import frappe
from frappe.utils import today, add_days, get_first_day, get_last_day


def can_view():
    return bool(
        set(frappe.get_roles())
        & {"System Manager", "Purchase Manager", "Purchase User"}
    )


@frappe.whitelist()
def get_data():
    if not can_view():
        frappe.throw("Buying access required", frappe.PermissionError)

    company = frappe.defaults.get_user_default("Company")
    if not company:
        frappe.throw("Set your default Company in Session Defaults.")

    frappe.get_doc("Company", company).check_permission("read")
    currency = frappe.db.get_value("Company", company, "default_currency")
    day = today()
    first = str(get_first_day(day))
    last = str(get_last_day(day))

    def count(doctype, filters):
        rows = frappe.get_list(
            doctype,
            filters=filters,
            fields=[{"COUNT": "name", "as": "value"}],
            order_by="",
            limit_page_length=1,
        )
        return int(rows[0].value or 0) if rows else 0

    def total(doctype, filters, field):
        rows = frappe.get_list(
            doctype,
            filters=filters,
            fields=[{"SUM": field, "as": "value"}],
            order_by="",
            limit_page_length=1,
        )
        return float(rows[0].value or 0) if rows else 0

    submitted = {"company": company, "docstatus": 1}
    pending = {
        **submitted,
        "per_received": ["<", 100],
        "status": ["not in", ["Closed", "Completed", "Cancelled", "Delivered"]],
    }
    month_orders = {
        **submitted,
        "transaction_date": ["between", [first, last]],
    }

    # Suppliers are shared masters; counts follow the user's permissions.
    suppliers = None
    if frappe.has_permission("Supplier", "read"):
        suppliers = count("Supplier", {"disabled": 0})

    purchases = None
    if frappe.has_permission("Purchase Invoice", "read"):
        purchases = total(
            "Purchase Invoice",
            {
                **submitted,
                "posting_date": ["between", [first, last]],
                "is_return": 0,
            },
            "base_grand_total",
        )

    trend = frappe.get_list(
        "Purchase Order",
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
    )

    recent = frappe.get_list(
        "Purchase Order",
        filters={"company": company, "docstatus": ["!=", 2]},
        fields=[
            "name", "supplier_name", "base_grand_total",
            "status", "transaction_date",
        ],
        order_by="creation desc",
        limit_page_length=5,
    )

    return {
        "company": company,
        "currency": currency,
        "orders": count("Purchase Order", submitted),
        "value": total("Purchase Order", submitted, "base_grand_total"),
        "suppliers": suppliers,
        "pending": count("Purchase Order", pending),
        "month_orders": count("Purchase Order", month_orders),
        "completed": count(
            "Purchase Order", {**submitted, "status": "Completed"}
        ),
        "purchases": purchases,
        "trend": trend,
        "recent": recent,
    }
add_to_apps_screen = globals().get("add_to_apps_screen", [])

if not any(
    item.get("name") == "integrasuite_buying_dashboard"
    for item in add_to_apps_screen
):
    add_to_apps_screen.append({
        "name": "integrasuite_buying_dashboard",
        "title": "Buying Dashboard",
        "logo": "/assets/erpnext/images/erpnext-logo.svg",
        "route": "/desk/integra-buying",
        "has_permission": "integrasuite_dashboard.buying_dashboard.can_view"
    })