'use client';

import { use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FOUNDERS } from '../page';
import './profile.css';

export default function FounderProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const founder = FOUNDERS.find((item) => item.id === id);

  if (!founder) notFound();

  return (
    <main className="founder-profile">
      <div className="founder-profile-cover">
        <Image
          src={founder.cover}
          alt={`${founder.name} cover`}
          fill
          priority
          unoptimized
          sizes="100vw"
        />
        <div className="founder-profile-cover-shade" />
      </div>

      <div className="founder-profile-shell">
        <nav className="founder-profile-nav" aria-label="Profile navigation">
          <Link href="/founders" className="founder-profile-back">
            ← Back to founders
          </Link>
          <Link href="/founders" className="founder-profile-directory">
            Explore directory
          </Link>
        </nav>

        <article className="founder-profile-card">
          <header className="founder-profile-header">
            <span className="founder-profile-kind">Founder</span>
            {founder.status ? (
              <span className="founder-profile-status">{founder.status}</span>
            ) : null}
            <h1>{founder.name}</h1>
            <p>{founder.role} · {founder.company}</p>
          </header>

          <dl className="founder-profile-details">
            <div>
              <dt>Location</dt>
              <dd>{founder.location}</dd>
            </div>
            <div>
              <dt>Company</dt>
              <dd>{founder.company}</dd>
            </div>
            <div>
              <dt>Sector</dt>
              <dd>{founder.sector}</dd>
            </div>
            <div>
              <dt>Company stage</dt>
              <dd>{founder.stage}</dd>
            </div>
            {founder.raised ? (
              <div>
                <dt>Raised</dt>
                <dd>{founder.raised}</dd>
              </div>
            ) : null}
          </dl>

          <section className="founder-profile-about">
            <span className="founder-profile-label">About</span>
            <p>{founder.description}</p>
          </section>

          <Link
            href={`/startups/${founder.company.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
            className="founder-profile-cta"
          >
            View company <span aria-hidden="true">→</span>
          </Link>
        </article>
      </div>
    </main>
  );
}
