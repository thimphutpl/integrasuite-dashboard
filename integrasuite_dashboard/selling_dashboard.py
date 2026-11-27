import frappe
from frappe.utils import today, add_days, get_first_day, get_last_day


def can_view():
    return (
        frappe.session.user != "Guest"
        and frappe.has_permission("Sales Order", "read")
    )


@frappe.whitelist()
def get_data():
    if not can_view():
        frappe.throw("Sales Order read access required", frappe.PermissionError)

    company = frappe.defaults.get_user_default("Company")
    if not company:
        frappe.throw("Set your default Company in Session Defaults.")
    frappe.get_doc("Company", company).check_permission("read")

    currency = frappe.db.get_value("Company", company, "default_currency")
    day = today()
    first, last = str(get_first_day(day)), str(get_last_day(day))
    submitted = {"company": company, "docstatus": 1}

    def aggregate(dt, filters, field=None):
        expression = (
            {"SUM": field, "as": "value"}
            if field else {"COUNT": "name", "as": "value"}
        )
        rows = frappe.get_list(
            dt, filters=filters, fields=[expression],
            order_by="", limit_page_length=1,
        )
        value = rows[0].value if rows else 0
        return float(value or 0) if field else int(value or 0)

    pending = {
        **submitted,
        "per_delivered": ["<", 100],
        "status": ["not in", ["Closed", "Completed", "Cancelled"]],
    }

    customers = None
    if frappe.has_permission("Customer", "read"):
        customers = aggregate("Customer", {"disabled": 0})

    sales = None
    if frappe.has_permission("Sales Invoice", "read"):
        sales = aggregate(
            "Sales Invoice",
            {**submitted, "posting_date": ["between", [first, last]]},
            "base_net_total",
        )

    return {
        "company": company,
        "currency": currency,
        "orders": aggregate("Sales Order", submitted),
        "value": aggregate("Sales Order", submitted, "base_grand_total"),
        "suppliers": customers,
        "pending": aggregate("Sales Order", pending),
        "month_orders": aggregate("Sales Order", {
            **submitted, "transaction_date": ["between", [first, last]]
        }),
        "completed": aggregate("Sales Order", {
            **submitted, "status": "Completed"
        }),
        "purchases": sales,
        "trend": frappe.get_list(
            "Sales Order",
            filters={
                **submitted,
                "transaction_date": ["between", [add_days(day, -29), day]],
            },
            fields=[
                "transaction_date",
                {"SUM": "base_grand_total", "as": "value"},
                {"COUNT": "name", "as": "orders"},
            ],
            group_by="transaction_date",
            order_by="transaction_date asc",
            limit_page_length=0,
        ),
        "recent": frappe.get_list(
            "Sales Order",
            filters={"company": company, "docstatus": ["!=", 2]},
            fields=[
                "name", "customer_name", "base_grand_total",
                "status", "transaction_date",
            ],
            order_by="creation desc",
            limit_page_length=5,
        ),
    }
