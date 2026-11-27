import frappe
from frappe.utils import today, add_days, get_first_day, get_last_day

DOCUMENTS = (
    "Lot Card", "Auction Invoice", "Grower", "Bidder", "Party Registration"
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
        frappe.throw("Auction read access required", frappe.PermissionError)

    company = frappe.defaults.get_user_default("Company")
    if not company:
        frappe.throw("Set your default Company in Session Defaults.")
    frappe.get_doc("Company", company).check_permission("read")
    currency = frappe.db.get_value("Company", company, "default_currency")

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
    invoice_access = readable("Auction Invoice")
    if invoice_access:
        meta = frappe.get_meta("Auction Invoice")
        required = [
            "company", "posting_date", "base_grand_total", "bidder_name"
        ]
        missing = [field for field in required if not meta.has_field(field)]
        if missing:
            frappe.throw("Missing Auction Invoice fields: " + ", ".join(missing))

        trend = frappe.get_list(
            "Auction Invoice",
            filters={
                **submitted,
                "posting_date": ["between", [add_days(day, -29), day]],
            },
            fields=[
                "posting_date",
                {"SUM": "base_grand_total", "as": "value"},
                {"COUNT": "name", "as": "orders"},
            ],
            group_by="posting_date",
            order_by="posting_date asc",
            limit_page_length=0,
        )
        recent = frappe.get_list(
            "Auction Invoice",
            filters={"company": company, "docstatus": ["!=", 2]},
            fields=["name", "bidder_name", "base_grand_total", "docstatus"],
            order_by="creation desc",
            limit_page_length=5,
        )

    return {
        "company": company,
        "currency": currency,
        "lots": aggregate("Lot Card", submitted),
        "invoice_value": aggregate(
            "Auction Invoice", submitted, "base_grand_total"
        ),
        "growers": aggregate("Grower", {"disabled": 0}),
        "bidders": aggregate("Bidder", {"disabled": 0}),
        "month_invoices": aggregate("Auction Invoice", monthly),
        "month_value": aggregate(
            "Auction Invoice", monthly, "base_grand_total"
        ),
        "drafts": aggregate(
            "Auction Invoice", {"company": company, "docstatus": 0}
        ),
        "registrations": aggregate("Party Registration", submitted),
        "invoice_access": invoice_access,
        "trend": [
            {**row, "transaction_date": row.posting_date}
            for row in trend
        ],
        "recent": [
            {
                "name": row.name,
                "supplier_name": row.bidder_name or "",
                "base_grand_total": row.base_grand_total,
                "status": "Submitted" if row.docstatus == 1 else "Draft",
            }
            for row in recent
        ],
    }
