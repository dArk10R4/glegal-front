import type { JSX, ReactNode } from "react";

const handler = {
  get(_: object, prop: string) {
    return ({ children, ...props }: { children?: ReactNode; [key: string]: unknown }) => {
      const htmlProps = Object.fromEntries(
        Object.entries(props).filter(
          ([key]) =>
            !key.startsWith("animate") &&
            !key.startsWith("initial") &&
            !key.startsWith("exit") &&
            !key.startsWith("transition") &&
            !key.startsWith("variants") &&
            !key.startsWith("whileHover") &&
            !key.startsWith("whileTap") &&
            !key.startsWith("whileInView") &&
            !key.startsWith("viewport") &&
            !key.startsWith("layout"),
        ),
      );
      const Tag = prop as keyof JSX.IntrinsicElements;
      return <Tag {...htmlProps}>{children}</Tag>;
    };
  },
};

export const motion = new Proxy({}, handler);

export const AnimatePresence = ({ children }: { children: ReactNode }) => (
  <>{children}</>
);

export const useAnimation = vi.fn(() => ({
  start: vi.fn(),
  stop: vi.fn(),
  set: vi.fn(),
}));

export const useInView = vi.fn(() => false);
