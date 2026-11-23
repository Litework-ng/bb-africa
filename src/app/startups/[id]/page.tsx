import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PROFILES } from '../../profiles/data';
import { STARTUP_CONTENT } from '../../profiles/startup-content';
import '../startups.css';

export function generateStaticParams() {
  return PROFILES
    .filter((profile) => profile.kind === 'Startup')
    .map(({ id }) => ({ id }));
}

export default async function StartupProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = PROFILES.find((item) => item.id === id && item.kind === 'Startup');
  if (!profile) notFound();

  const content = STARTUP_CONTENT[id];
  const detail = (label: string) => profile.details.find((item) => item.label === label)?.value;
  const industry = content?.industry ?? detail('Sector') ?? 'Not specified';
  const stage = content?.stage ?? detail('Stage') ?? 'Not specified';
  const founded = content?.founded ?? detail('Founded');
  const teamSize = content?.teamSize ?? detail('Team size');

  return (
    <main className={`sd directory-profile ${STARTUP_CONTENT[id] ? 'with-enriched-data' : ''}`}>
      <div className="directory-profile-cover">
        <Image src={content?.logo || profile.cover} alt={`${profile.name} cover`} fill priority unoptimized sizes="100vw" />
        <div className="directory-profile-cover-shade" />
      </div>

      <div className="directory-profile-shell">
        <nav className="directory-profile-nav" aria-label="Profile navigation">
          <Link href="/startups" className="sd-back">← Back to startups</Link>
          <Link href="/startups" className="directory-profile-directory">Explore directory</Link>
        </nav>

        <article className="directory-profile-card">
          <header className="directory-profile-header">
            <span className="directory-profile-kind">Startup</span>
            {profile.status ? <span className="directory-profile-status">{profile.status}</span> : null}
            <h1>{profile.name}</h1>
            <p>{content?.tagline ?? profile.description}</p>
          </header>

          <dl className="directory-profile-details">
            <div><dt>Location</dt><dd>{profile.location}</dd></div>
            <div><dt>Industry</dt><dd>{industry}</dd></div>
            <div><dt>Founded</dt><dd>{founded || '—'}</dd></div>
            <div><dt>Stage</dt><dd>{stage}</dd></div>
            <div><dt>Team size</dt><dd>{teamSize || '—'}</dd></div>
          </dl>

          <section className="directory-profile-about">
            <span className="directory-profile-label">About</span>
            <p>{content?.overview ?? profile.description}</p>
          </section>

          {content?.products?.length ? (
            <section className="directory-profile-about">
              <span className="directory-profile-label">Products & services</span>
              <div className="directory-profile-products">
                {content.products.map((product) => (
                  <article key={product.name}>
                    {product.image ? (
                      <div className="directory-profile-product-image">
                        <Image src={product.image} alt="" fill unoptimized sizes="(max-width: 700px) 100vw, 240px" />
                      </div>
                    ) : null}
                    <h2>{product.name}</h2>
                    <p>{product.description}</p>
                  </article>
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </div>
    </main>
  );
}
