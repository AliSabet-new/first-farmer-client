export interface SocketProviderProps {
  children: Readonly<React.ReactNode>;
  /** When false, context still mounts but socket does not connect yet. */
  autoConnect?: boolean;
}
