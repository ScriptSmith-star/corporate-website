"use client";
import Link from "next/link";
export default function ErrorPage({error,reset}:{error:Error,reset:()=>void}){ return (<main className="container-x py-24 max-w-2xl text-center"><h1 className="font-serif text-4xl text-ink font-semibold">Something went wrong on our side</h1><p className="text-muted mt-4">We are sorry. Please try again, or return home.</p><div className="flex gap-3 justify-center mt-8"><button className="btn-primary" onClick={reset}>Try again</button><Link href="/" className="btn-secondary">Go home</Link></div></main>); }
