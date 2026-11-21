import { AbstractControl, FormArray, ValidationErrors, ValidatorFn } from '@angular/forms';
import { FIELD, FIELD_KEYS } from '@shared/types/translation-field.type';
import { TranslationInput } from '@shared/models/translation-input.model';

export function requiredNameFieldValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const fields = control.get('fields');

    if (!fields) {
      return null;
    }

    const hasNameField = fields.value?.some(
      (field: { field: FIELD | null }) => field.field === 'NAME',
    );

    return hasNameField
      ? null
      : { requiredNameField: true };
  };
}



/**
 * Validates that a translation does not contain duplicate fields.
 */
export function uniqueTranslationFieldsValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const fields = control.get('fields');

    if (!fields || !Array.isArray(fields.value)) {
      return null;
    }

    const fieldValues = fields.value
      .map((item: { field: FIELD | null }) => item.field)
      .filter((field): field is FIELD => field !== null);

    const hasDuplicates = new Set(fieldValues).size !== fieldValues.length;

    return hasDuplicates
      ? { duplicateTranslationFields: true }
      : null;
  };
}


export function requiredNameAndAnotherFieldValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const fields = control.get('fields') as FormArray;

    if (!fields) {
      return null;
    }

    const fieldNames = fields.controls.map(
      field => field.get('field')?.value
    );

    const hasName = fieldNames.includes('NAME');
    const hasAnotherField = fieldNames.some(field => field !== 'NAME');

    if (!hasName) {
      return { requiredNameField: true };
    }

    if (!hasAnotherField) {
      return { requiredAnotherField: true };
    }

    return null;
  };
}
