import Link from "next/link";
export default function NotFound() {
    return <main className="center">
        <p className="mono">404 / NOT IN THE NOTEBOOK</p>
        <h1 className="serif big">That page isn't here.</h1>
        <p className="muted">It may have moved, been unpublished, or never existed.</p>
        <Link href="/" className="btn p">Back home</Link>
    </main>
}
