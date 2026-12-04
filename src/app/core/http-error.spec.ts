import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage } from './http-error';

describe('errorMessage', () => {
  it('prefers field errors, then the API message, then the status', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 400, error: { fieldErrors: { amount: 'must be positive' } } })))
      .toBe('amount must be positive');
    expect(errorMessage(new HttpErrorResponse({ status: 422, error: { message: 'Insufficient funds' } })))
      .toBe('Insufficient funds');
    expect(errorMessage(new HttpErrorResponse({ status: 500, error: null }))).toBe('Request failed (500)');
    expect(errorMessage(new HttpErrorResponse({ status: 0 }))).toContain('Cannot reach the server');
    expect(errorMessage(new Error('x'))).toContain('Something went wrong');
  });
});
