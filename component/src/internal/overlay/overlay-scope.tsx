import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useState,
} from "react";

export type IqujiOverlayContainer =
  | HTMLElement
  | ShadowRoot
  | RefObject<HTMLElement | ShadowRoot | null>
  | null;

export type IqujiOverlayScopeProviderProps = {
  children: ReactNode;
  container: IqujiOverlayContainer;
};

const IqujiOverlayScopeContext = createContext<
  IqujiOverlayContainer | undefined
>(undefined);

// Nested modals share a portal root so hiding the parent cannot hide the child.
// Popovers and tooltips still mount inside the closest modal.
const ModalRoot = createContext<IqujiOverlayContainer | undefined>(undefined);

export function useModalRoot() {
  return useContext(ModalRoot);
}

export function IqujiOverlayScopeProvider({
  children,
  container,
}: IqujiOverlayScopeProviderProps) {
  // A parent ref is populated after its children's layout effects. Passing
  // the ref straight through can leave a persistent portal on document.body.
  const ref = container && "current" in container ? container : null;
  const [target, setTarget] = useState<HTMLElement | ShadowRoot | null>(null);
  useEffect(() => {
    if (ref && ref.current !== target) setTarget(ref.current);
  });
  const root = ref ? target : container;
  return (
    <ModalRoot.Provider value={root}>
      <FloatingScope container={root}>{children}</FloatingScope>
    </ModalRoot.Provider>
  );
}

export function FloatingScope({
  children,
  container,
}: IqujiOverlayScopeProviderProps) {
  return (
    <IqujiOverlayScopeContext.Provider value={container}>
      {children}
    </IqujiOverlayScopeContext.Provider>
  );
}

export function useIqujiOverlayContainer() {
  return useContext(IqujiOverlayScopeContext);
}
