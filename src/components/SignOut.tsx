"use client";
export default function SignOut() {
    return <button className="admin-link"
        onClick={
            async () => {
                try {
                    await fetch("/api/admin/logout", { method: "POST" })
                } finally {
                    window.location.href = "/"
                }
            }
        }>
        <span className="icon">↪</span>
        <span className="grow">Sign out</span>
    </button>
}
