import React from "react";

import { observer } from "mobx-react-lite";

import { TagInput } from "@blueprintjs/core";
import { Setting } from "./Setting.jsx";

export const StringArraySetting = observer(({ setting, get, set, search }) => {
  const { label, description } = setting;

  return (
    <Setting
      className="StringListSetting"
      label={label}
      description={description}
      search={search}
      labelSearchTarget={setting.labelSearchTarget}
    >
      <TagInput
        values={get(setting)}
        onChange={strings => set(setting, strings)}
        fill={true}
        tagProps={{ minimal: true, intent: "primary" }}
        addOnBlur={true}
      />
    </Setting>
  );
});
