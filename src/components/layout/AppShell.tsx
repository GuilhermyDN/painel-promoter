import { NavLink, Outlet } from "react-router-dom";
import "../../styles/shell.css";

function linkClass({ isActive }: { isActive: boolean }) {
    return isActive ? "shellNavLink active" : "shellNavLink";
}

export default function AppShell() {
    return (
        <div className="shell">
            <aside className="shellSidebar">
                <div className="shellBrand">
                    <div className="shellBrandBadge">SP</div>
                    <div>
                        <strong>Snake Panel</strong>
                        <span>Painel operacional</span>
                    </div>
                </div>

                <nav className="shellNav">
                    <NavLink to="/missions" className={linkClass}>
                        Missões
                    </NavLink>

                    <NavLink to="/missions/new" className={linkClass}>
                        Nova missão
                    </NavLink>

                    <NavLink to="/promoters" className={linkClass}>
                        Promoters
                    </NavLink>

                    <NavLink to="/logs" className={linkClass}>
                        Logs
                    </NavLink>
                </nav>
            </aside>

            <div className="shellMain">
                <header className="shellHeader">
                    <div>
                        <h1>Painel</h1>
                        <p>Controle operacional de missões, promoters e webhook</p>
                    </div>
                </header>

                <main className="shellContent">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}