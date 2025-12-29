import {
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'IsStrictBoolean', async: false })
export class IsStrictBooleanConstraint implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    switch (value) {
      case undefined:
        return true;
      case '':
        return true;
      case 'true':
        return true;
      case 'false':
        return true;
      default:
        return typeof value === 'boolean';
    }
  }

  defaultMessage(args: ValidationArguments) {
    return `${args.property} must be either true, false, or an empty string`;
  }
}
