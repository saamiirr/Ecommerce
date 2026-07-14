import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'CheckGte', async: false })
export class CheckGte implements ValidatorConstraintInterface {
  validate(value: number, args: ValidationArguments) {
    return !(value < args.object[args.constraints[0] as string]);
  }

  defaultMessage(args: ValidationArguments) {
    return `Cannot accept ${args?.property} to be lower than ${args?.constraints[0]}`;
  }
}

export function IsGte(
  constraints: string[] = [],
  validationOptions?: ValidationOptions,
) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints,
      validator: CheckGte,
    });
  };
}
