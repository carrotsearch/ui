import React from "react";

import { runInAction } from "mobx";
import { observer } from "mobx-react-lite";
import { Checkbox } from "@blueprintjs/core";

export const StoreCheckbox = observer(({ store, property, ...props }) => {
  return (
    <Checkbox
      {...props}
      checked={!!store[property]}
      onChange={e =>
        runInAction(() => {
          store[property] = e.target.checked;
        })
      }
    />
  );
});
