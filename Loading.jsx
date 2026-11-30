import React from "react";

import "./Loading.css";
import "three-dots/dist/three-dots.css";

import { observer } from "mobx-react-lite";
import classnames from "classnames";

export const Loading = observer(({ isLoading }) => {
  return (
    <div className={classnames("Loading", { visible: isLoading() })}>
      <div className="dot-bricks" />
    </div>
  );
});
