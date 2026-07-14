import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { CouponTypeEnum } from '../enum';

@ValidatorConstraint({ name: 'CouponDiscount', async: false })
export class CouponDiscount implements ValidatorConstraintInterface {
  validate(value: number, args: ValidationArguments) {
    if (
      (args.object['type'] as CouponTypeEnum) == CouponTypeEnum.PERCENTAGE &&
      value > 100
    ) {
      return false;
    }
    return true;
  }

  defaultMessage(args: ValidationArguments) {
    return `We cannot accept  ${args?.property} to exceed 100%`;
  }
}

export function IsValidDiscount(
  constraints: string[] = [],
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints,
      validator: CouponDiscount,
    });
  };
}

@ValidatorConstraint({ name: 'DateRange', async: false })
export class DateRange implements ValidatorConstraintInterface {
  validate(value: Date, args: ValidationArguments) {
    return (
      new Date(value).getTime() >
      new Date(args.object[args.constraints[0] as string]).getTime()
    );
  }

  defaultMessage(args: ValidationArguments) {
    return `We cannot accept  ${args?.property} to be lower than  ${args?.constraints[0]}`;
  }
}

export function IsDateGte(
  constraints: string[] = [],
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints,
      validator: DateRange,
    });
  };
}

@ValidatorConstraint({ name: 'DateGraterThanNow', async: false })
export class DateGraterThanNow implements ValidatorConstraintInterface {
  validate(value: Date, args: ValidationArguments) {
    return new Date(value).getTime() > Date.now();
  }

  defaultMessage(args: ValidationArguments) {
    return `We cannot accept  ${args?.property} to be lower than now`;
  }
}

export function IsDateGtNow(
  constraints: string[] = [],
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints,
      validator: DateGraterThanNow,
    });
  };
}
