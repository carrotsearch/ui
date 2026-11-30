import React from "react";

import "./RadioSetting.css";

import { Radio, RadioGroup } from "@blueprintjs/core";
import { observer } from "mobx-react-lite";
import { LabelWithHelp, Setting } from "./Setting.jsx";

export const RadioSetting = observer(({ setting, get, set, search }) => {
  const { label, description, options, inline } = setting;

  return (
    <Setting
      className="RadioSetting"
      label={label}
      description={description}
      search={search}
      labelSearchTarget={setting.labelSearchTarget}
    >
      <RadioGroup
        onChange={e => set(setting, e.target.value)}
        selectedValue={get(setting)}
        inline={inline}
      >
        {options.map(o => (
          <Radio value={o.value} key={o.value}>
            <LabelWithHelp
              label={o.label || o.value}
              description={o.description}
            />
          </Radio>
        ))}
      </RadioGroup>
    </Setting>
  );
});
