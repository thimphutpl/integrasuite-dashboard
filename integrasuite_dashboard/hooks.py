app_name = "integrasuite_dashboard"
app_title = "IntegraSuite Dashboard"
app_publisher = "Thimphu TechPark"
app_description = "Module dashboards for IntegraSuite ERP"
app_email = "sdema@thimphutechpark.bt"
app_license = "mit"


app_include_js = [
    "/assets/integrasuite_dashboard/buying_launcher.js",
    "/assets/integrasuite_dashboard/module_launchers.js",
]

# Asset dashboard registration


# One desktop entry for all dashboards.
add_to_apps_screen = [{
    "name": "integrasuite_dashboard",
    "title": "IntegraSuite Dashboards",
    "logo": "/assets/integrasuite_dashboard/dashboard-hub.svg",
    "route": "/desk/integra-dashboards",
}]

app_include_js = [
    path for path in globals().get("app_include_js", [])
    if path not in {
        "/assets/integrasuite_dashboard/buying_launcher.js",
        "/assets/integrasuite_dashboard/module_launchers.js",
        "/assets/integrasuite_dashboard/dashboard_hub_launcher.js",
    }
] + ["/assets/integrasuite_dashboard/dashboard_hub_launcher.js"]
