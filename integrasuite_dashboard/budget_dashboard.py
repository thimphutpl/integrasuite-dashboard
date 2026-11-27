import frappe
from frappe.utils import today, add_days, get_first_day, get_last_day

DOCUMENTS = (
    "Budget", "Committed Budget", "Consumed Budget",
    "Supplementary Budget", "Budget Reappropiation",
)


def readable(dt):
    return (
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
        frappe.throw("Budget read access required", frappe.PermissionError)

    company = frappe.defaults.get_user_default("Company")
    if not company:
        frappe.throw("Set your default Company in Session Defaults.")
    frappe.get_doc("Company", company).check_permission("read")

    day = today()
    first, last = str(get_first_day(day)), str(get_last_day(day))
    submitted = {"company": company, "docstatus": 1}

    def aggregate(dt, field=None, extra=None):
        if not readable(dt):
            return None
        expression = (
            {"SUM": field, "as": "value"}
            if field else {"COUNT": "name", "as": "value"}
        )
        rows = frappe.get_list(
            dt,
            filters={**submitted, **(extra or {})},
            fields=[expression],
            order_by="",
            limit_page_length=1,
        )
        value = rows[0].value if rows else 0
        return float(value or 0) if field else int(value or 0)

    trend, recent = [], []
    consumption_access = bool(readable("Consumed Budget"))
    if consumption_access:
        trend = frappe.get_list(
            "Consumed Budget",
            filters={
                **submitted,
                "reference_date": ["between", [add_days(day, -29), day]],
            },
            fields=[
                "reference_date",
                {"SUM": "amount", "as": "value"},
                {"COUNT": "name", "as": "orders"},
            ],
            group_by="reference_date",
            order_by="reference_date asc",
            limit_page_length=0,
        )
        recent = frappe.get_list(
            "Consumed Budget",
            filters=submitted,
            fields=["name", "reference_no", "amount", "docstatus"],
            order_by="creation desc",
            limit_page_length=5,
        )

    return {
        "company": company,
        "currency": frappe.db.get_value(
            "Company", company, "default_currency"
        ),
        "open_commitments": aggregate(
            "Committed Budget", "unconsumed_amount", {"closed": 0}
        ),
        "consumed": aggregate("Consumed Budget", "amount"),
        "supplementary": aggregate("Supplementary Budget"),
        "reappropriations": aggregate("Budget Reappropiation"),
        "commitment_count": aggregate("Committed Budget"),
        "consumption_count": aggregate("Consumed Budget"),
        "month_consumed": aggregate(
            "Consumed Budget", "amount",
            {"reference_date": ["between", [first, last]]},
        ),
        "reappropriation_amount": aggregate(
            "Budget Reappropiation", "total_reappropiation_amount"
        ),
        "consumption_access": consumption_access,
        "trend": [
            {**row, "transaction_date": row.reference_date}
            for row in trend
        ],
        "recent": [
            {
                "name": row.name,
                "supplier_name": row.reference_no or "",
                "base_grand_total": row.amount,
                "status": "Submitted",
            }
            for row in recent
        ],
    }
