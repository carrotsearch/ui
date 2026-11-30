import React, { useId } from "react";

import { Tabs } from "@blueprintjs/core";
import classnames from "classnames";

import "./PointedTabs.css";

export const PointedTabs = ({ children, id, ...props }) => {
  const generatedId = useId();
  return (
    <Tabs
      {...props}
      id={id || generatedId}
      className={classnames("PointedTabs", props.className)}
    >
      {children}
    </Tabs>
  );
};
