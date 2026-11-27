import frappe


@frappe.whitelist()
def get_dashboards():
    if frappe.session.user == "Guest":
        frappe.throw("Please sign in.", frappe.PermissionError)

    roles = set(frappe.get_roles())
    manager = "System Manager" in roles

    def readable(*doctypes):
        return any(
            frappe.db.exists("DocType", dt)
            and frappe.has_permission(dt, "read")
            for dt in doctypes
        )

    entries = [
        ("hr", "HR", "People, attendance, leave and payroll",
         "hr-icon.png", True),
        ("buying", "Buying", "Suppliers and purchasing",
         "buying-icon.png",
         bool(roles & {"System Manager", "Purchase Manager", "Purchase User"})),
        ("accounting", "Accounting", "Accounts and financial activity",
         "account.png",
         bool(roles & {"System Manager", "Accounts Manager", "Accounts User"})),
        ("stock", "Stock", "Inventory and stock movements",
         "stock.png",
         bool(roles & {"System Manager", "Stock Manager", "Stock User"})),
        ("asset", "Asset", "Assets, movements and maintenance",
         "asset.png", readable("Asset")),
        ("selling", "Selling", "Customers and sales orders",
         "sell.png", readable("Sales Order")),
        ("budget", "Budget", "Commitments and budget consumption",
         "budget.jpeg",
         manager or readable(
             "Budget", "Committed Budget", "Consumed Budget",
             "Supplementary Budget", "Budget Reappropiation"
         )),
        ("auction", "Auction", "Lot cards, growers and bidders",
         "auction.jpeg",
         manager or readable(
             "Lot Card", "Auction Invoice", "Grower",
             "Bidder", "Party Registration"
         )),
        ("fleet", "Fleet", "Equipment, fuel and repairs",
         "fleet.png",
         manager or readable(
             "Equipment", "POL Receive", "Repair And Services",
             "Repair And Service Invoice", "Hire Charge Invoice"
         )),
    ]

    return [
        {
            "key": key,
            "title": title,
            "description": description,
            "icon": "/assets/integrasuite_dashboard/" + icon,
            "route": "/desk/integra-" + key,
        }
        for key, title, description, icon, allowed in entries
        if allowed and frappe.db.exists("Page", "integra-" + key)
    ]
