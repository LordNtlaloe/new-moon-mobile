// app/hooks/useFrameworkReady.ts
import { useEffect } from "react";

declare global {
  var frameworkReady: boolean;
}

export function useFrameworkReady() {
  useEffect(() => {
    global.frameworkReady = true;
  });
}
