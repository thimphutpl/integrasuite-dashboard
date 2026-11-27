from collections import defaultdict
import frappe
from frappe.utils import today, add_days, get_first_day, flt

ROLES = {
    "accounting": {"System Manager", "Accounts Manager", "Accounts User"},
    "stock": {"System Manager", "Stock Manager", "Stock User"},
}

def rows(dt, fields, filters):
    result = []
    start = 0
    while True:
        batch = frappe.get_list(
            dt, fields=fields, filters=filters,
            order_by="name asc", limit_start=start,
            limit_page_length=1000
        )
        result.extend(batch)
        if len(batch) < 1000:
            return result
        start += 1000

@frappe.whitelist()
def get_data(module):
    if module not in ROLES:
        frappe.throw("Unknown dashboard")
    if not set(frappe.get_roles()).intersection(ROLES[module]):
        frappe.throw("Access denied", frappe.PermissionError)

    company = frappe.defaults.get_user_default("Company")
    if not company:
        frappe.throw("Set your default Company in Session Defaults.")
    frappe.get_doc("Company", company).check_permission("read")

    currency = frappe.db.get_value("Company", company, "default_currency")
    day = today()
    start = add_days(day, -29)
    first = str(get_first_day(day))
    submitted = {"company": company, "docstatus": 1}
    trend = defaultdict(lambda: [0, 0])

    if module == "accounting":
        fields = [
            "posting_date", "outstanding_amount",
            "conversion_rate", "base_grand_total"
        ]
        sales = rows("Sales Invoice", fields, submitted)
        purchases = rows("Purchase Invoice", fields, submitted)
        drafts = rows(
            "Journal Entry", ["name"],
            {"company": company, "docstatus": 0}
        )
        banks = rows(
            "Account", ["name"],
            {"company": company, "account_type": "Bank", "is_group": 0}
        )
        ledger = rows(
            "GL Entry", ["debit", "credit"],
            {
                "company": company,
                "account": ["in", [r.name for r in banks]],
                "is_cancelled": 0,
                "posting_date": ["<=", day]
            }
        ) if banks else []

        for records, index in [(sales, 0), (purchases, 1)]:
            for r in records:
                date = str(r.posting_date)
                if start <= date <= day:
                    trend[date][index] += flt(r.base_grand_total)

        cards = [
            ["Invoice Receivables", sum(
                flt(r.outstanding_amount) * flt(r.conversion_rate)
                for r in sales
            ), True, "Net outstanding sales invoices"],
            ["Invoice Payables", sum(
                flt(r.outstanding_amount) * flt(r.conversion_rate)
                for r in purchases
            ), True, "Net outstanding purchase invoices"],
            ["Bank Ledger Balance", sum(
                flt(r.debit) - flt(r.credit) for r in ledger
            ), True, "Company currency through today"],
            ["Draft Journals", len(drafts), False, "Not submitted"],
        ]
        summary = [
            ["Sales Invoiced This Month", sum(
                flt(r.base_grand_total) for r in sales
                if first <= str(r.posting_date) <= day
            ), True],
            ["Purchases Invoiced This Month", sum(
                flt(r.base_grand_total) for r in purchases
                if first <= str(r.posting_date) <= day
            ), True],
            ["Submitted Sales Invoices", len(sales), False],
            ["Submitted Purchase Invoices", len(purchases), False],
        ]
        dt = "Journal Entry"
        value_field = "total_debit"
        series = ["Sales invoiced", "Purchases invoiced"]
        chart_title = "Invoiced Sales and Purchases"
        recent_title = "Recent Journal Entries"
        value_label = "Total debit"

    else:
        warehouses = rows(
            "Warehouse", ["name"],
            {"company": company, "disabled": 0, "is_group": 0}
        )
        bins = rows(
            "Bin", ["item_code", "actual_qty", "stock_value"],
            {"warehouse": ["in", [r.name for r in warehouses]]}
        ) if warehouses else []

        items = rows(
            "Item", ["name"], {"disabled": 0, "is_stock_item": 1}
        )
        ledger = rows(
            "Stock Ledger Entry",
            ["posting_date", "stock_value_difference"],
            {
                "company": company, "is_cancelled": 0,
                "posting_date": ["between", [start, day]]
            }
        )
        for r in ledger:
            value = flt(r.stock_value_difference)
            values = trend[str(r.posting_date)]
            values[0] += max(value, 0)
            values[1] += abs(min(value, 0))

        cards = [
            ["Active Stock Items", len(items), False, "Shared item masters"],
            ["Stock Value", sum(flt(r.stock_value) for r in bins),
             True, "Active company warehouses"],
            ["Warehouses", len(warehouses), False, "Active non-group warehouses"],
            ["Negative Stock Bins", sum(
                flt(r.actual_qty) < 0 for r in bins
            ), False, "Item and warehouse combinations"],
        ]
        summary = [
            ["Items with Positive Stock", len({
                r.item_code for r in bins if flt(r.actual_qty) > 0
            }), False],
            ["Value Increases · 30 Days", sum(
                max(flt(r.stock_value_difference), 0) for r in ledger
            ), True],
            ["Value Decreases · 30 Days", sum(
                abs(min(flt(r.stock_value_difference), 0)) for r in ledger
            ), True],
            ["Ledger Movements · 30 Days", len(ledger), False],
        ]
        dt = "Stock Entry"
        value_field = "total_outgoing_value"
        series = ["Value increase", "Value decrease"]
        chart_title = "Stock Value Movement"
        recent_title = "Recent Stock Entries"
        value_label = "Outgoing value"

    recent = frappe.get_list(
        dt, filters={"company": company},
        fields=["name", "posting_date", value_field, "docstatus"],
        order_by="creation desc", limit_page_length=5
    )

    return {
        "company": company, "currency": currency,
        "cards": cards, "summary": summary,
        "trend": [[date, *values] for date, values in sorted(trend.items())],
        "series": series, "chart_title": chart_title,
        "recent_title": recent_title, "doctype": dt,
        "value_label": value_label,
        "recent": [{
            "name": r.name, "date": str(r.posting_date),
            "value": flt(r.get(value_field)),
            "status": ["Draft", "Submitted", "Cancelled"][r.docstatus]
        } for r in recent]
    }
