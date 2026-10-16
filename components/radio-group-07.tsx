"use client";

import { RadioGroup as RadioGroupPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

export interface RadioOption {
  value: string;
  label: string;
}

interface RadioGroup07Props {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options?: RadioOption[];
  className?: string;
}

const defaultOptions: RadioOption[] = [
  {
    value: "Utilities",
    label: "Utilities",
  },
  {
    value: "Jewellery",
    label: "Jewellery",
  },
  {
    value: "Dresses",
    label: "Dresses",
  },
];

export function RadioGroup07({
  value,
  defaultValue = "Utilities",
  onValueChange,
  options = defaultOptions,
  className,
}: RadioGroup07Props) {
  return (
    <RadioGroupPrimitive.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      className={cn("grid w-full grid-cols-3 gap-3", className)}
    >
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option.value}
          value={option.value}
          className="flex items-center justify-center rounded-lg px-3 py-2 text-center text-xs ring-[1px] ring-border data-[state=checked]:ring-2 data-[state=checked]:ring-blue-500 bg-white hover:bg-neutral-50/80 data-[state=checked]:bg-blue-50/30 data-[state=checked]:text-blue-600 transition-colors cursor-pointer select-none focus:outline-none"
        >
          <span className="font-semibold tracking-tight">{option.label}</span>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}

export default RadioGroup07;
