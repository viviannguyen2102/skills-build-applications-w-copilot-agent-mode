import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  path: string;
  emptyText: string;
  getItems: (data: T) => readonly unknown[];
  renderItem: (item: unknown, index: number) => ReactNode;
};

type RequestState<T> =
  | { status: 'loading'; data?: undefined }
  | { status: 'success'; data: T }
  | { status: 'error'; data?: undefined };

export function CapabilityCard<T>({
  title,
  description,
  path,
  emptyText,
  getItems,
  renderItem,
}: Props<T>) {
  const [state, setState] = useState<RequestState<T>>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    getJson<T>(path)
      .then((data) => {
        if (active) setState({ status: 'success', data });
      })
      .catch(() => {
        if (active) setState({ status: 'error' });
      });

    return () => {
      active = false;
    };
  }, [path]);

  const items = state.status === 'success' ? getItems(state.data) : [];

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {state.status === 'loading' && (
          <p role="status">Loading {title.toLowerCase()}...</p>
        )}
        {state.status === 'error' && (
          <p role="alert">Unable to load {title.toLowerCase()}.</p>
        )}
        {state.status === 'success' && items.length === 0 && (
          <p>{emptyText}</p>
        )}
        {state.status === 'success' && items.length > 0 && (
          <ul className="list-unstyled mb-0">
            {items.map((item, index) => (
              <li key={index}>{renderItem(item, index)}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
