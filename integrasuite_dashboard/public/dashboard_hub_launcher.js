$(document).on("desktop_screen", function(event, {desktop}) {
    const grid = desktop.wrapper.find(".icons-container .icons").first();
    if (!grid.length) return;

    // Reuse the registered hub tile when it is already present.
    const existing = grid.find('a[href="/desk/integra-dashboards"]');
    if (existing.length || grid.find("[data-dashboard-hub]").length) return;

    const tile = $(frappe.render_template("desktop_icon", {
        icon: {
            label: __("IntegraSuite Dashboards"),
            logo_url: "/assets/integrasuite_dashboard/dashboard-hub.svg",
            desk_route: null
        }
    }));
    tile.attr("data-dashboard-hub", "1");
    tile.find(".icon-link, .icon-title")
        .attr("href", "/desk/integra-dashboards");
    grid.append(tile);
});
