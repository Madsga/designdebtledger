import { ButtonLink } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';

export function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <>
      <PageHeader title={`This ${what} doesn’t exist`} />
      <Card>
        <EmptyState
          icon="search"
          title="Nothing here"
          actions={
            <ButtonLink to="/list" variant="primary">
              Go to the prioritised list
            </ButtonLink>
          }
        >
          The link may be old, or the {what} was removed. Everything logged is on the prioritised list.
        </EmptyState>
      </Card>
    </>
  );
}
