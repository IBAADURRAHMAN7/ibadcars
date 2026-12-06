import { createContext, useContext, useEffect, useState } from 'react';
import { subscribeCars } from '../lib/cars';

const CarsContext = createContext({ cars: [], loading: true, error: null });

// One live subscription shared by every page, so navigating never refetches.
export function CarsProvider({ children }) {
  const [state, setState] = useState({ cars: [], loading: true, error: null });

  useEffect(
    () =>
      subscribeCars(
        (cars) => setState({ cars, loading: false, error: null }),
        (error) => setState((s) => ({ ...s, loading: false, error })),
      ),
    [],
  );

  return <CarsContext.Provider value={state}>{children}</CarsContext.Provider>;
}

export const useCars = () => useContext(CarsContext);
