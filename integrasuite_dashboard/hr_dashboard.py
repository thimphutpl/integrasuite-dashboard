from frappe.query_builder.functions import Count
import frappe
from frappe.utils import today, get_first_day, get_last_day, add_days

@frappe.whitelist()
def get_data():
    if not set(frappe.get_roles()).intersection(
        {"System Manager", "HR Manager", "HR User"}
    ):
        frappe.throw("HR access required", frappe.PermissionError)

    day = today()
    first = str(get_first_day(day))
    last = str(get_last_day(day))

    def count(dt, filters):
        result = frappe.get_list(
            dt, filters=filters, fields=[{"COUNT": "name", "as": "total"}],
            limit_page_length=1
        )
        return int(result[0].total or 0) if result else 0

    employees = count("Employee", {"status": "Active"})
    present = frappe.get_list(
        "Attendance",
        filters={"attendance_date": day, "docstatus": 1,
                 "status": ["in", ["Present", "Work From Home"]]},
        fields=["employee"], group_by="employee", limit_page_length=0
    )
    leave = frappe.get_list(
        "Leave Application",
        filters={"from_date": ["<=", day], "to_date": [">=", day],
                 "status": "Approved", "docstatus": 1},
        fields=["employee"], group_by="employee", limit_page_length=0
    )

    payroll = None
    if frappe.has_permission("Salary Slip", "read"):
        rows = frappe.get_list(
            "Salary Slip",
            filters={"docstatus": 1, "start_date": ["between", [first, last]]},
            fields=["currency", {"SUM": "net_pay", "as": "total"}],
            group_by="currency", limit_page_length=0
        )
        payroll = [{"currency": r.currency, "total": r.total or 0} for r in rows]

    trend = frappe.get_list(
        "Attendance",
        filters={"docstatus": 1,
                 "attendance_date": ["between", [add_days(day, -29), day]],
                 "status": ["in", ["Present", "Work From Home"]]},
        fields=["attendance_date", Count(frappe.qb.DocType("Attendance").employee).distinct().as_("total")],
        group_by="attendance_date", order_by="attendance_date asc",
        limit_page_length=0
    )
    recent = frappe.get_list(
        "Leave Application",
        fields=["name", "employee_name", "leave_type", "status"],
        order_by="creation desc", limit_page_length=5
    )
    return {
        "employees": employees,
        "present": len(present),
        "leave": len(leave),
        "attendance": round(len(present) / employees * 100, 1) if employees else None,
        "payroll": payroll,
        "joins": count("Employee", {"date_of_joining": ["between", [first, last]]}),
        "exits": count("Employee", {"relieving_date": ["between", [first, last]]}),
        "applications": count("Leave Application", {"posting_date": ["between", [first, last]]}),
        "pending": count("Leave Application", {"status": "Open", "docstatus": ["!=", 2]}),
        "training": count("Training Event", {"start_time": ["between", [first, last + " 23:59:59"]]}),
        "trend": trend,
        "recent": recent
    }
