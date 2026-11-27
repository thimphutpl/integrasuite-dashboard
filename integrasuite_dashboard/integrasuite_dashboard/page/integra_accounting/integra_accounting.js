frappe.pages["integra-accounting"].on_page_load = function(wrapper) {
    frappe.require("/assets/integrasuite_dashboard/module_dashboards.js").then(() => {
        window.integrasuiteRenderDashboard(wrapper, "accounting");
    });
};
