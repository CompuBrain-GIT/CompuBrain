import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ChevronRight } from 'lucide-react';
import type { NavColumn, NavItem, NavLink } from '@/config/navigation';
import { keepHyphenated } from '@/lib/keep-hyphenated';

interface Props {
  item: NavItem;
  id: string;
  open: boolean;
  onNavigate: () => void;
}

/**
 * Mega-menu panel. The same markup serves desktop (full-width panel under the header) and the
 * mobile drawer, so no menu text is duplicated in the DOM. Three layouts:
 * - 'tabs' (Services): a numbered category rail; hovering, focusing or clicking a category shows its
 *   subcategories, description and "Explore" link beside it. In the drawer it becomes an accordion.
 * - 'grid' (Products, Industries): an intro rail and an even, ruled grid of links.
 * - default (About): intro plus link columns.
 */
export function MegaMenu(props: Props) {
  const { item } = props;
  if (!item.columns) return null;
  if (item.layout === 'tabs') return <TabsMenu {...props} />;
  if (item.layout === 'grid') return <GridMenu {...props} />;
  return <ColumnsMenu {...props} />;
}

const shellClass = (open: boolean, extra: string) => `mega${open ? ' is-open' : ''} ${extra}`;

function LinkList({ links, onNavigate, className = 'mega__list' }: { links: NavLink[]; onNavigate: () => void; className?: string }) {
  return (
    <ul className={className}>
      {links.map((l) => (
        <li key={l.label}>
          <Link to={l.href} onClick={onNavigate}>
            {l.label}
            {l.description && <span className="mega__desc">{keepHyphenated(l.description)}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function TabsMenu({ item, id, open, onNavigate }: Props) {
  const columns = item.columns as NavColumn[];
  const [active, setActive] = useState<number | null>(0);
  const panelId = (i: number) => `${id}-panel-${i}`;

  return (
    <div id={id} className={shellClass(open, 'mega--tabs')}>
      <div className="mega__inner">
        <div className="mega__rail">
          {item.intro && <p className="mega__eyebrow">{item.intro}</p>}
          <ul className="mega__tabs">
            {columns.map((c, i) => (
              <li key={c.heading.label} style={{ order: i * 2 }}>
                <button
                  type="button"
                  className="mega__tab"
                  aria-expanded={active === i}
                  aria-controls={panelId(i)}
                  onMouseEnter={() => window.matchMedia('(min-width: 1100px)').matches && setActive(i)}
                  onFocus={() => window.matchMedia('(min-width: 1100px)').matches && setActive(i)}
                  onClick={() => setActive((a) => (a === i && !window.matchMedia('(min-width: 1100px)').matches ? null : i))}
                >
                  <span className="mega__tab-num" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="mega__tab-label">{c.heading.label}</span>
                  <ChevronRight className="mega__tab-icon" size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <Link className="mega__all" to={item.href} onClick={onNavigate}>
            View all {item.label.toLowerCase()}
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="mega__panels">
          {columns.map((c, i) => (
            <section key={c.heading.label} id={panelId(i)} className="mega__panel" hidden={active !== i} style={{ order: i * 2 + 1 }} aria-label={c.heading.label}>
              <div className="mega__panel-head">
                <div>
                  <p className="mega__panel-title">{c.heading.label}</p>
                  {c.heading.description && <p className="mega__panel-desc">{keepHyphenated(c.heading.description)}</p>}
                </div>
                <Link className="mega__explore" to={c.heading.href} onClick={onNavigate} aria-label={`Explore ${c.heading.label}`}>
                  Explore category
                  <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
              {c.groups ? (
                <div className="mega__groups">
                  {c.groups.map((g) => (
                    <div className="mega__group" key={g.heading.label}>
                      <Link className="mega__subheading" to={g.heading.href} onClick={onNavigate}>
                        {g.heading.label}
                      </Link>
                      <LinkList links={g.links} onNavigate={onNavigate} className="mega__list mega__list--plain" />
                    </div>
                  ))}
                </div>
              ) : (
                <LinkList links={c.links} onNavigate={onNavigate} className="mega__list mega__list--ruled" />
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

function GridMenu({ item, id, open, onNavigate }: Props) {
  const links = (item.columns as NavColumn[]).flatMap((c) => c.links);
  return (
    <div id={id} className={shellClass(open, 'mega--grid')}>
      <div className="mega__inner">
        <div className="mega__rail">
          <p className="mega__count">
            {links.length}
            <span>{item.label.toLowerCase()}</span>
          </p>
          {item.intro && <p className="mega__eyebrow">{item.intro}</p>}
          <Link className="mega__all" to={item.href} onClick={onNavigate}>
            View all {item.label.toLowerCase()}
            <ArrowRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
        <LinkList links={links} onNavigate={onNavigate} className="mega__list mega__list--ruled mega__list--grid" />
      </div>
    </div>
  );
}

function ColumnsMenu({ item, id, open, onNavigate }: Props) {
  const columns = item.columns as NavColumn[];
  const many = columns.length > 1;
  return (
    <div id={id} className={shellClass(open, `${many ? 'mega--wide' : ''}${item.intro ? '' : ' mega--plain'}`)}>
      <div className="mega__inner">
        {item.intro && (
          <div className="mega__intro">
            <p>{item.intro}</p>
            <Link className="link-arrow" to={item.href} onClick={onNavigate}>
              View all {item.label.toLowerCase()}
            </Link>
          </div>
        )}
        <div className="mega__columns">
          {columns.map((col) => (
            <div className="mega__col" key={col.heading.label}>
              <Link className="mega__heading" to={col.heading.href} onClick={onNavigate}>
                {col.heading.label}
              </Link>
              {col.links.length > 0 && <LinkList links={col.links} onNavigate={onNavigate} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
