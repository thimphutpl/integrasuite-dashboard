$(document).on("desktop_screen", function (event, { desktop }) {
    const allowed = ["System Manager", "Purchase Manager", "Purchase User"];

    if (!allowed.some(role => frappe.user.has_role(role))) {
        return;
    }

    const grid = desktop.wrapper.find(".icons-container .icons").first();

    if (!grid.length || grid.find('[data-buying-shortcut]').length) {
        return;
    }

    const tile = $(frappe.render_template("desktop_icon", {
        icon: {
            label: __("Buying Dashboard"),
            logo_url: "/assets/integrasuite_dashboard/buying-icon.png?v=2",
            desk_route: null
        }
    }));

    tile.attr("data-buying-shortcut", "1");
    tile.find(".icon-link, .icon-title")
        .attr("href", "/desk/integra-buying");

    grid.append(tile);
});