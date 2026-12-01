import { useEffect, useState } from 'react';

type Props<T, Item> = {
  title: string;
  description: string;
  load: () => Promise<T>;
  emptyText: string;
  getItems: (data: T) => readonly Item[];
  renderItem: (item: Item) => string;
};

type RequestState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error' };

export function CapabilityCard<T, Item>({
  title,
  description,
  load,
  emptyText,
  getItems,
  renderItem,
}: Props<T, Item>) {
  const [state, setState] = useState<RequestState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    load()
      .then((data) => {
        if (active) setState({ status: 'success', data });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });

    return () => {
      active = false;
    };
  }, [load]);

  const items = state.status === 'success' ? getItems(state.data) : [];

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {state.status === 'loading' && <p role="status">Loading {title.toLowerCase()}...</p>}
        {state.status === 'error' && <p role="alert">Unable to load {title.toLowerCase()}.</p>}
        {state.status === 'success' && items.length === 0 && <p>{emptyText}</p>}
        {state.status === 'success' && items.length > 0 && (
          <ul className="list-unstyled mb-0">
            {items.map((item, index) => <li key={index}>{renderItem(item)}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}
