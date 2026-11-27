frappe.pages["integra-dashboards"].on_page_load = function(wrapper) {
    const page = frappe.ui.make_app_page({
        parent: wrapper,
        title: __("IntegraSuite Dashboards"),
        single_column: true
    });

    const esc = value => frappe.utils.escape_html(String(value ?? ""));
    const root = $(`
        <div class="idh">
            <style>
                .idh{max-width:1100px;margin:24px auto;padding:0 16px}
                .idh-heading{margin-bottom:28px}
                .idh-heading h2{font-size:24px;font-weight:700}
                .idh-heading p,.idh-message{color:var(--text-muted)}
                .idh-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
                .idh-card{display:flex;align-items:center;gap:18px;padding:24px;
                    border:1px solid var(--border-color);border-radius:14px;
                    background:var(--card-bg);color:var(--text-color);
                    text-decoration:none;transition:box-shadow .15s}
                .idh-card:hover{color:var(--text-color);text-decoration:none;
                    box-shadow:0 4px 14px #00000012}
                .idh-card:focus-visible{outline:2px solid var(--primary);outline-offset:3px}
                .idh-card img{width:58px;height:58px;object-fit:contain;flex-shrink:0}
                .idh-card strong{display:block;font-size:16px;margin-bottom:5px}
                .idh-card small{display:block;color:var(--text-muted);font-size:12px}
                @media(max-width:950px){.idh-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
                @media(max-width:600px){.idh-grid{grid-template-columns:1fr}}
            </style>
            <div class="idh-heading">
                <h2>${__("Your dashboards")}</h2>
                <p>${__("Choose a module to view its dashboard.")}</p>
            </div>
            <p class="idh-message" role="status"></p>
            <div class="idh-grid"></div>
        </div>
    `).appendTo(page.main);

    async function refresh() {
        root.find(".idh-message").text(__("Loading dashboards…"));
        root.find(".idh-grid").empty();
        try {
            const {message: dashboards} = await frappe.call({
                method: "integrasuite_dashboard.dashboard_hub.get_dashboards"
            });
            root.find(".idh-grid").html((dashboards || []).map(d => `
                <a class="idh-card" href="${esc(d.route)}">
                    <img src="${esc(d.icon)}" alt="">
                    <div>
                        <strong>${esc(__(d.title))}</strong>
                        <small>${esc(__(d.description))}</small>
                    </div>
                </a>
            `).join(""));
            root.find(".idh-message").text(
                dashboards?.length ? "" : __("No dashboards available to your user.")
            );
        } catch (error) {
            root.find(".idh-message").text(__("Could not load dashboards. Please try Refresh."));
            console.error(error);
        }
    }

    page.set_primary_action(__("Refresh"), refresh, "refresh");
    refresh();
};
