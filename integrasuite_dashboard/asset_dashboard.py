import frappe
from frappe.utils import today, add_days, get_first_day, get_last_day


def can_view():
    return frappe.session.user != "Guest" and frappe.has_permission("Asset", "read")


@frappe.whitelist()
def get_data():
    if not can_view():
        frappe.throw("Asset access required", frappe.PermissionError)

    company = frappe.defaults.get_user_default("Company")
    if not company:
        frappe.throw("Set your default Company in Session Defaults.")

    frappe.get_doc("Company", company).check_permission("read")
    currency = frappe.db.get_value("Company", company, "default_currency")
    meta = frappe.get_meta("Asset")
    required = [
        "company", "asset_name", "status", "total_asset_cost",
        "purchase_date", "asset_category"
    ]
    missing = [field for field in required if not meta.has_field(field)]
    if missing:
        frappe.throw("Missing Asset fields: " + ", ".join(missing))

    day = today()
    first, last = str(get_first_day(day)), str(get_last_day(day))
    submitted = {"company": company, "docstatus": 1}

    def aggregate(filters, field=None):
        expression = (
            {"SUM": field, "as": "value"}
            if field else {"COUNT": "name", "as": "value"}
        )
        rows = frappe.get_list(
            "Asset", filters=filters, fields=[expression],
            order_by="", limit_page_length=1
        )
        return float(rows[0].value or 0) if rows else 0

    trend = frappe.get_list(
        "Asset",
        filters={
            **submitted,
            "purchase_date": ["between", [add_days(day, -29), day]],
        },
        fields=[
            "purchase_date",
            {"SUM": "total_asset_cost", "as": "value"},
            {"COUNT": "name", "as": "orders"},
        ],
        group_by="purchase_date",
        order_by="purchase_date asc",
        limit_page_length=0,
    )

    recent = frappe.get_list(
        "Asset",
        filters={"company": company, "docstatus": ["!=", 2]},
        fields=[
            "name", "asset_name", "total_asset_cost",
            "status", "purchase_date"
        ],
        order_by="creation desc",
        limit_page_length=5,
    )

    return {
        "company": company,
        "currency": currency,
        "orders": int(aggregate(submitted)),
        "value": aggregate(submitted, "total_asset_cost"),
        "suppliers": int(aggregate({
            "company": company, "docstatus": 0
        })),
        "pending": int(aggregate({
            **submitted, "status": "Submitted"
        })),
        "month_orders": int(aggregate({
            **submitted,
            "purchase_date": ["between", [first, last]],
        })),
        "completed": int(aggregate({
            **submitted, "status": "Fully Depreciated"
        })),
        "purchases": aggregate({
            **submitted,
            "purchase_date": ["between", [first, last]],
        }, "total_asset_cost"),
        "trend": [
            {**row, "transaction_date": row.purchase_date}
            for row in trend
        ],
        "recent": [
            {
                "name": row.name,
                "supplier_name": row.asset_name,
                "base_grand_total": row.total_asset_cost,
                "status": row.status,
            }
            for row in recent
        ],
    }
