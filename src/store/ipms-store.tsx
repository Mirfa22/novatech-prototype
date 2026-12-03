import { createContext, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type { Dispatch, ReactElement, ReactNode } from "react";

import { INITIAL_STATE, ipmsReducer } from "./ipms-model";
import type { IpmsAction, IpmsState } from "./ipms-model";

interface IpmsContextValue {
  state: IpmsState;
  dispatch: Dispatch<IpmsAction>;
}

function missingProvider(): never {
  throw new Error("IpmsProvider is missing above this component");
}

const IpmsContext = createContext<IpmsContextValue>({
  state: INITIAL_STATE,
  dispatch: missingProvider,
});

export function IpmsProvider({ children }: { children: ReactNode }): ReactElement {
  const [state, dispatch] = useReducer(ipmsReducer, INITIAL_STATE);

  // The 48-hour proposal window starts in the browser: a server clock would mismatch on hydration.
  useEffect(() => {
    dispatch({ type: "clockStarted", now: Date.now() });
  }, []);

  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <IpmsContext.Provider value={value}>{children}</IpmsContext.Provider>;
}

export function useIpms(): IpmsContextValue {
  return useContext(IpmsContext);
}

// The current time, refreshed every second; undefined until the browser has mounted.
export function useNow(): number | undefined {
  const [now, setNow] = useState<number>();

  useEffect(() => {
    setNow(Date.now());
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return (): void => {
      window.clearInterval(timer);
    };
  }, []);

  return now;
}
