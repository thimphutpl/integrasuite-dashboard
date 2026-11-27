import frappe
from frappe.utils import today, add_days, get_first_day, get_last_day

DOCUMENTS = (
    "Equipment", "POL Receive", "Repair And Services",
    "Repair And Service Invoice", "Hire Charge Invoice",
)


def readable(dt):
    return bool(
        frappe.db.exists("DocType", dt)
        and frappe.has_permission(dt, "read")
    )


def can_view():
    return frappe.session.user != "Guest" and any(
        readable(dt) for dt in DOCUMENTS
    )


@frappe.whitelist()
def get_data():
    if not can_view():
        frappe.throw("Fleet read access required", frappe.PermissionError)

    company = frappe.defaults.get_user_default("Company")
    if not company:
        frappe.throw("Set your default Company in Session Defaults.")
    frappe.get_doc("Company", company).check_permission("read")

    day = today()
    first, last = str(get_first_day(day)), str(get_last_day(day))
    submitted = {"company": company, "docstatus": 1}
    monthly = {**submitted, "posting_date": ["between", [first, last]]}

    def aggregate(dt, filters, field=None):
        if not readable(dt):
            return None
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

    trend, recent = [], []
    fuel_access = readable("POL Receive")
    if fuel_access:
        trend = frappe.get_list(
            "POL Receive",
            filters={
                **submitted,
                "posting_date": ["between", [add_days(day, -29), day]],
            },
            fields=[
                "posting_date",
                {"SUM": "total_amount", "as": "value"},
                {"COUNT": "name", "as": "orders"},
            ],
            group_by="posting_date",
            order_by="posting_date asc",
            limit_page_length=0,
        )
        recent = frappe.get_list(
            "POL Receive",
            filters={"company": company, "docstatus": ["!=", 2]},
            fields=["name", "equipment", "total_amount", "docstatus"],
            order_by="creation desc",
            limit_page_length=5,
        )

    # Repair invoices have their own currency; restrict the sum to
    # company currency rather than adding different currencies together.
    currency = frappe.db.get_value("Company", company, "default_currency")
    repair_month = {**monthly, "currency": currency}

    return {
        "company": company,
        "currency": currency,
        "equipment": aggregate(
            "Equipment", {"company": company, "disabled": 0}
        ),
        "fuel_value": aggregate("POL Receive", monthly, "total_amount"),
        "fuel_count": aggregate("POL Receive", monthly),
        "repair_value": aggregate(
            "Repair And Service Invoice", repair_month, "grand_total"
        ),
        "repair_count": aggregate(
            "Repair And Service Invoice", repair_month
        ),
        "open_repairs": aggregate(
            "Repair And Services",
            {**submitted, "completion_status": "In Process"},
        ),
        "completed_repairs": aggregate(
            "Repair And Services",
            {**submitted, "completion_status": "Completed"},
        ),
        "hire_outstanding": aggregate(
            "Hire Charge Invoice",
            {**submitted, "currency": currency},
            "outstanding_amount",
        ),
        "fuel_access": fuel_access,
        "trend": [
            {**row, "transaction_date": row.posting_date}
            for row in trend
        ],
        "recent": [
            {
                "name": row.name,
                "supplier_name": row.equipment or "",
                "base_grand_total": row.total_amount,
                "status": "Submitted" if row.docstatus == 1 else "Draft",
            }
            for row in recent
        ],
    }
