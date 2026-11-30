import { useState, useEffect, createElement } from "react";

export const Lazy = props => {
  const [component, setComponent] = useState(null);

  const loader = props.loader;
  useEffect(() => {
    // Wrap in a function, so that a function component is not taken for a state updater.
    loader().then(c => setComponent(() => c));
  }, [loader]);

  return component ? createElement(component, props.props) : null;
};
