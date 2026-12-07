import type { ReactNode } from 'react';

/** Title row (with optional crumb and lead), actions on the right, tabs underneath. */
export function PageHeader({ title, crumb, lead, actions, tabs }: { title: string; crumb?: ReactNode; lead?: ReactNode; actions?: ReactNode; tabs?: ReactNode }) {
  return (
    <header className="col g16">
      <div className="row between wrap g16 top">
        <div className="col g4">
          {crumb}
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
        </div>
        {actions && <div className="row wrap g8">{actions}</div>}
      </div>
      {tabs}
    </header>
  );
}
