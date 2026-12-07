from pathlib import Path
import base64, html, sys
root = Path.cwd()
out = Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
def embedded(path):
    return "data:image/png;base64," + base64.b64encode(path.read_bytes()).decode()
logo = embedded(root / "public/images/sems-logo.png")
screens = sorted((root / "cypress/screenshots").rglob("*.png"))
pages = [
("Home", "/", "01-home", ["Logo | Home | Features | Sign in | Sign up", "Hero • energy monitoring • call to action", "Example reading list • energy features • about"]),
("Sign up", "/register", "02-register", ["Logo and sign-in link", "Full name | email | password | confirm password", "Create account • validation • login link"]),
("Sign in", "/login", "02-login", ["Logo and create account", "Email | password | show password", "Sign In • session validation"]),
("Dashboard", "/dashboard", "03-dashboard", ["Dashboard | Analytics | Recommendations | Reports | Users | My Profile", "Consumption | electricity cost | records", "Reading date | consumption | rate | notes • Add Reading", "Reading table • Edit • Delete"]),
("Analytics", "/analytics", "04-analytics", ["Protected navigation", "Usage and cost summary", "Consumption trend • comparison • charts"]),
("Recommendations", "/recommendations", "05-recommendations", ["Protected navigation", "Energy usage insights", "Energy-saving recommendations"]),
("Reports", "/reports", "06-reports", ["Protected navigation", "Search and date filters • totals", "Reading table • CSV export • print"]),
("Users", "/users", "07-users", ["Protected navigation", "Search users", "Active members • role • own email"]),
("My Profile", "/myprofile", "08-profile", ["Protected navigation", "Full name | email | current password | optional new password", "Save profile • Delete account • confirmation"])
]
style = """body{font:15px Arial,sans-serif;color:#082542;margin:36px;line-height:1.5}h1{font-size:30px}h2{color:#247416}h3{margin:8px 0}header{border-bottom:3px solid #4bbd0b;padding-bottom:12px}header img{width:150px}.page{break-before:page;page-break-before:always}.wire{margin:14px 0;border:2px solid #b1c9d6;border-radius:10px;padding:12px}.box{border:1px solid #c4d5dc;background:#eff7f3;text-align:center;padding:12px;margin:7px;border-radius:6px}img.shot{max-width:100%;max-height:440px;object-fit:contain;border:1px solid #ccc}table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:8px;text-align:left}small{color:#576775} @page{size:letter;margin:15mm}"""
body = f'<header><img src="{logo}"><h1>Smart Energy Management System</h1><h2>External Design Document · Version 3</h2></header><p>COMP229 — Web Application Development | Centennial College</p><p>SEMS Development Team: Yonis Galayr and Oleksandr Pereimybida</p><h2>Purpose and scope</h2><p>Record electricity consumption and rates, calculate costs, review analytics, discover savings recommendations and export reports. The second release adds user directory and profile management.</p><h2>Architecture</h2><div class="wire"><div class="box">React / Next.js user interface</div><div class="box">Same-origin /api proxy</div><div class="box">Express REST API · JWT authentication · Mongoose</div><div class="box">MongoDB · User and EnergyReading collections</div></div><h2>Authentication and data privacy</h2><p>Passwords are hashed. The API checks the session and active account. Users manage their own readings and profile; account deletion disables the account and retains readings. Public landing examples contain no real readings.</p><h2>Visual system</h2><p><b style="color:#082542">Navy #082542</b> · <b style="color:#328c19">Green #328c19</b> · Light background #f4f8fa. Responsive navigation indicates the current page.</p>'
body += '<section class="page"><h2>API and data model</h2><p>User: fullName, email, password hash, role, active status, timestamps. EnergyReading: user reference, reading date, kWh, rate, calculated total cost, notes, timestamps.</p><table><tr><th>Endpoint</th><th>Purpose</th></tr>'
for path,purpose in [("POST /api/auth/register","Create account"),("POST /api/auth/login; GET /api/auth/me; POST /api/auth/logout","Session management"),("GET /api/users","Read active user directory"),("GET, PUT, DELETE /api/users/me","Read, update and deactivate own account"),("GET, POST /api/energy; GET, PUT, DELETE /api/energy/:id","Owner-scoped energy reading CRUD")]:
 body += f'<tr><td>{html.escape(path)}</td><td>{html.escape(purpose)}</td></tr>'
body += '</table><h2>Release and testing</h2><p>Intended production deployment: Vercel frontend, Render Express service, MongoDB Atlas. Actual deployed URL, test recording, performance report and branch-merge screenshots are separate evidence.</p></section>'
for title, route, key, boxes in pages:
 body += f'<section class="page"><h2>{title} — {route}</h2><h3>Wireframe</h3><div class="wire">'
 body += ''.join('<div class="box">'+html.escape(b)+'</div>' for b in boxes) + '</div><h3>Application screenshot</h3>'
 found = next((p for p in screens if p.stem == key), None)
 if found: body += f'<img class="shot" src="{embedded(found)}"><p><small>Actual local Cypress screenshot.</small></p>'
 else: body += '<p>Screenshot pending: capture this page during a successful local or cloud test before submission.</p>'
 body += '</section>'
(out / "SEMS_EDD_v3.html").write_text('<!doctype html><html><meta charset="utf-8"><title>SEMS EDD v3</title><style>'+style+'</style>'+body+'</html>')
