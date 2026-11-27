$(document).on("desktop_screen", function(event, {desktop}) {
    const grid = desktop.wrapper.find(".icons-container .icons").first();
    if (!grid.length) return;

    [
        ["asset", "Asset Dashboard", ["System Manager", "Asset Manager", "Asset User"]],
        ["accounting", "Accounting Dashboard", ["System Manager", "Accounts Manager", "Accounts User"]],
        ["stock", "Stock Dashboard", ["System Manager", "Stock Manager", "Stock User"]]
    ].forEach(([key, title, roles]) => {
        if (!roles.some(role => frappe.user.has_role(role))) return;
        if (grid.find(`[data-module-shortcut="${key}"]`).length) return;

        const tile = $(frappe.render_template("desktop_icon", {
            icon: {
                label: __(title),
                logo_url: key === "asset"
                ? "/assets/integrasuite_dashboard/asset.png"
                : (key === "stock"
                    ? "/assets/integrasuite_dashboard/stock.png"
                    : (key === "accounting"
                    ? "/assets/integrasuite_dashboard/account.png"
                    : `/assets/integrasuite_dashboard/${key}-icon.svg`)),
                desk_route: null
            }
        }));
        tile.attr("data-module-shortcut", key);
        tile.find(".icon-link, .icon-title").attr("href", `/desk/integra-${key}`);
        grid.append(tile);
    });
});

// Selling dashboard shortcut
$(document).on("desktop_screen", function(event, {desktop}) {
    if (!(frappe.boot.user.can_read || []).includes("Sales Order")) return;
    const grid = desktop.wrapper.find(".icons-container .icons").first();
    if (!grid.length || grid.find('[data-module-shortcut="selling"]').length) return;

    const tile = $(frappe.render_template("desktop_icon", {
        icon: {
            label: __("Selling Dashboard"),
            logo_url: "/assets/integrasuite_dashboard/sell.png",
            desk_route: null
        }
    }));
    tile.attr("data-module-shortcut", "selling");
    tile.find(".icon-link, .icon-title").attr("href", "/desk/integra-selling");
    grid.append(tile);
});

// Budget dashboard shortcut
$(document).on("desktop_screen", function(event, {desktop}) {
    const readable = frappe.boot.user.can_read || [];
    const doctypes = [
        "Budget", "Committed Budget", "Consumed Budget",
        "Supplementary Budget", "Budget Reappropiation"
    ];
    if (!frappe.user.has_role("System Manager") && !doctypes.some(dt => readable.includes(dt))) return;

    const grid = desktop.wrapper.find(".icons-container .icons").first();
    if (!grid.length || grid.find('[data-module-shortcut="budget"]').length) return;

    const tile = $(frappe.render_template("desktop_icon", {
        icon: {
            label: __("Budget Dashboard"),
            logo_url: "/assets/integrasuite_dashboard/budget.jpeg",
            desk_route: null
        }
    }));
    tile.attr("data-module-shortcut", "budget");
    tile.find(".icon-link, .icon-title").attr("href", "/desk/integra-budget");
    grid.append(tile);
});

// Auction dashboard shortcut
$(document).on("desktop_screen", function(event, {desktop}) {
    const readable = frappe.boot.user.can_read || [];
    const doctypes = [
        "Lot Card", "Auction Invoice", "Grower", "Bidder", "Party Registration"
    ];
    if (!frappe.user.has_role("System Manager") && !doctypes.some(dt => readable.includes(dt))) return;

    const grid = desktop.wrapper.find(".icons-container .icons").first();
    if (!grid.length || grid.find('[data-module-shortcut="auction"]').length) return;

    const tile = $(frappe.render_template("desktop_icon", {
        icon: {
            label: __("Auction Dashboard"),
            logo_url: "/assets/integrasuite_dashboard/auction.jpeg",
            desk_route: null
        }
    }));
    tile.attr("data-module-shortcut", "auction");
    tile.find(".icon-link, .icon-title").attr("href", "/desk/integra-auction");
    grid.append(tile);
});

// Fleet dashboard shortcut
$(document).on("desktop_screen", function(event, {desktop}) {
    const readable = frappe.boot.user.can_read || [];
    const doctypes = [
        "Equipment", "POL Receive", "Repair And Services",
        "Repair And Service Invoice", "Hire Charge Invoice"
    ];
    if (!frappe.user.has_role("System Manager") && !doctypes.some(dt => readable.includes(dt))) return;

    const grid = desktop.wrapper.find(".icons-container .icons").first();
    if (!grid.length || grid.find('[data-module-shortcut="fleet"]').length) return;

    const tile = $(frappe.render_template("desktop_icon", {
        icon: {
            label: __("Fleet Dashboard"),
            logo_url: "/assets/integrasuite_dashboard/fleet.png",
            desk_route: null
        }
    }));
    tile.attr("data-module-shortcut", "fleet");
    tile.find(".icon-link, .icon-title").attr("href", "/desk/integra-fleet");
    grid.append(tile);
});
