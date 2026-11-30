import React, { useEffect, useState } from "react";

import "./NumericSetting.css";

import { observer } from "mobx-react-lite";

import { FormGroup, NumericInput, Slider, InputGroup } from "@blueprintjs/core";

import { ceil125, decimalPlaces, normalizeNumber } from "../lang/math.js";
import { Setting } from "./Setting.jsx";

const clampWhenInteger = (v, integer) => (integer ? Math.max(1, v) : v);

/**
 * Common heuristics for the spinner and spinner+slider number editors.
 */
const useNumberSettingHeuristics = (setting, set, inputStep, initialValue) => {
  const { min, max, integer } = setting;

  const inputPrecision = decimalPlaces(inputStep);

  // Render value in the input box with fewest decimal places possible.
  const formatInputValue = v =>
    Number.isFinite(v)
      ? (v * 1.0).toFixed(Math.min(decimalPlaces(v), inputPrecision))
      : "";

  // Internal storage of the string entered in the input box.
  // We cannot convert immediately to a number because it wouldn't be possible
  // to enter a decimal point or a minus sign.
  const [stringValue, setStringValue] = useState(
    formatInputValue(initialValue)
  );
  useEffect(() => {
    setStringValue(formatInputValue(initialValue));
  }, [initialValue]);

  // Triggers the change for the parent component to react on.
  const onNumberValueChange = (v, step) => {
    // Never let an invalid value (empty input, for example) through to the store,
    // revert to the last valid value instead.
    if (!Number.isFinite(v)) {
      setStringValue(formatInputValue(initialValue));
      return;
    }

    // The slider component sometimes delivers values along the lines of 0.499999999.
    // We'll round this up to the required precision, removing the long tail.
    const m = Math.pow(10, inputPrecision);
    const vRounded = Math.round(v * m) / m;

    // For integer inputs, we align the successive slider values to me multiples of the
    // step value. For example, if the setting has a 2...100 range and step of 5, make the slider
    // produce values of 2, 5, 10, 15, ... rather than 2, 7, 12, 17.
    const aligned =
      integer && Number.isFinite(min) ? vRounded - (vRounded % step) : vRounded;
    const toSet = normalizeNumber(aligned, { min, max, integer });
    setStringValue(formatInputValue(toSet));
    set(setting, toSet);
  };

  return { stringValue, setStringValue, onNumberValueChange };
};

/**
 * A setting for spinner-based editing of a numeric value. This variant is useful
 * for editing parameters for which minimum or maximum value is not specified.
 */
export const SpinnerNumericSetting = observer(
  ({ setting, get, set, search, spinnerEnabled = true, children }) => {
    const { label, description, min, max, step, integer } = setting;

    const value = get(setting);

    const inputStepRaw =
      step !== undefined
        ? step
        : min !== undefined && max !== undefined
        ? (min - max) / 100
        : 1;
    const inputStep = clampWhenInteger(ceil125(inputStepRaw), integer);

    const { stringValue, setStringValue, onNumberValueChange } =
      useNumberSettingHeuristics(setting, set, inputStep, value);

    // Parse string into a float when the focus leaves the input box.
    const commitStringValue = () =>
      onNumberValueChange(parseFloat(stringValue), 1);

    const onSpinnerValueChange = v => onNumberValueChange(v, inputStep);

    return (
      <Setting
        className="NumericSettingSimple"
        label={label}
        description={description}
        labelSearchTarget={setting.labelSearchTarget}
        search={search}
      >
        <FormGroup
          inline={true}
          fill={false}
          className="NumericSettingControls"
        >
          <NumericInput
            onBlur={commitStringValue}
            onButtonClick={onSpinnerValueChange}
            value={stringValue}
            onValueChange={(v, vs) => setStringValue(vs)}
            fill={false}
            min={min}
            max={max}
            stepSize={inputStep}
            minorStepSize={inputStep}
            majorStepSize={inputStep}
            clampValueOnBlur={true}
            disabled={!spinnerEnabled}
          />
          {children}
        </FormGroup>
      </Setting>
    );
  }
);
export const NumericSettingSimple = SpinnerNumericSetting; // for backward-compatibility

/**
 * A setting for spinner- and slider-based editing of a single numeric value.
 * This component applies a number of heuristics to make the experience smooth,
 * including automatic value step computation.
 */
export const SpinnerAndSliderNumericSetting = observer(
  ({ setting, get, set, search }) => {
    const { label, description, min, max, step, integer, onRelease } = setting;
    const value = get(setting);

    const range = max - min;

    // Compute the value step to be a multiple of 1, 2 or 5.
    const inputStepRaw = step !== undefined ? step : range / 100;
    const sliderStepRaw = step !== undefined ? step : range / 20;

    const inputStep = clampWhenInteger(ceil125(inputStepRaw), integer);
    const sliderStep = clampWhenInteger(ceil125(sliderStepRaw), integer);

    // Compute the number of decimal places we need for display.
    const boundsLabelPrecision = Math.max(
      decimalPlaces(min),
      decimalPlaces(max)
    );
    const valueLabelPrecision = decimalPlaces(sliderStep);

    const doOnRelease = () => {
      onRelease && onRelease();
    };

    // Render bounds without decimal places, if possible.
    const sliderLabelRenderer = v =>
      (v * 1.0).toFixed(
        v === min || v === max ? boundsLabelPrecision : valueLabelPrecision
      );

    const { stringValue, setStringValue, onNumberValueChange } =
      useNumberSettingHeuristics(setting, set, inputStep, value);

    // Parse string into a float when the focus leaves the input box.
    const commitStringValue = () => {
      onNumberValueChange(parseFloat(stringValue), 1);
      doOnRelease();
    };

    const onSpinnerValueChange = v => onNumberValueChange(v, inputStep);
    const onSliderValueChange = v => onNumberValueChange(v, sliderStep);

    const v = Math.max(Math.min(value, max), min);

    return (
      <Setting
        className="NumericSetting"
        label={label}
        description={description}
        labelSearchTarget={setting.labelSearchTarget}
        search={search}
      >
        <FormGroup inline={true} fill={true} className="NumericSettingControls">
          <NumericInput
            onBlur={commitStringValue}
            onButtonClick={onSpinnerValueChange}
            value={stringValue}
            onValueChange={(v, vs) => setStringValue(vs)}
            fill={false}
            min={min}
            max={max}
            stepSize={inputStep}
            minorStepSize={inputStep}
            majorStepSize={inputStep}
            clampValueOnBlur={true}
          />
          <Slider
            value={v}
            onChange={onSliderValueChange}
            onRelease={doOnRelease}
            fill={false}
            min={min}
            max={max}
            stepSize={sliderStep}
            labelStepSize={range}
            labelRenderer={sliderLabelRenderer}
          />
        </FormGroup>
      </Setting>
    );
  }
);
export const NumericSetting = SpinnerAndSliderNumericSetting; // for backward-compatibility

/**
 * A numeric setting that uses the native HTML number input. It may show the spinner,
 * but will still allow entering arbitrary numbers.
 */
export const InputNumericSetting = observer(
  ({ setting, get, set, search, children }) => {
    const { label, description, min, max, integer } = setting;

    const value = get(setting);
    const format = v => (Number.isFinite(v) ? `${v}` : "");

    // Internal storage of the string entered in the input box. Only valid
    // numbers are passed to the parent component.
    const [stringValue, setStringValue] = useState(format(value));
    useEffect(() => {
      setStringValue(format(value));
    }, [value]);

    const onChange = e => {
      const text = e.target.value;
      setStringValue(text);

      // Propagate values that are valid as they are. The remaining ones
      // (out of range, for example) are corrected when the focus leaves the box.
      const parsed = parseFloat(text);
      if (normalizeNumber(parsed, setting) === parsed) {
        set(setting, parsed);
      }
    };

    const commitStringValue = () => {
      const normalized = normalizeNumber(stringValue, setting);
      if (normalized === undefined) {
        // Revert to the last valid value.
        setStringValue(format(value));
      } else {
        setStringValue(format(normalized));
        set(setting, normalized);
      }
    };

    return (
      <Setting
        className="InputNumericSetting"
        label={label}
        description={description}
        labelSearchTarget={setting.labelSearchTarget}
        search={search}
      >
        <FormGroup
          inline={true}
          fill={false}
          className="NumericSettingControls"
        >
          <InputGroup
            value={stringValue}
            type="number"
            min={min}
            max={max}
            step={integer ? 1 : "any"}
            onBlur={commitStringValue}
            onChange={onChange}
            fill={false}
          />
          {children}
        </FormGroup>
      </Setting>
    );
  }
);
