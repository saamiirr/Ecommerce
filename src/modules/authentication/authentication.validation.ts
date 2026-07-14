import { Types } from 'mongoose';
import { z } from 'zod';

export const generalValidationFields = {
  id: z.string().refine((val) => {
    return Types.ObjectId.isValid(val);
  }, 'Invalid id format'),
  email: z.email(),
  password: z
    .string()
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,16}$/, {
      error: 'weak password',
    }),

  phone: z
    .string({ error: 'phone is required' })
    .regex(/^(00201|\+201|01)(0|1|2|5)\d{8}$/),

  otp: z.string({ error: 'phone is required' }).regex(/^\d{6}$/),

  username: z.string().min(2).max(25),
  gender: z.enum(['male', 'female']),
  confirmPassword: z.string(),
  file: function (mimetype: string[]) {
    return z
      .strictObject({
        fieldname: z.string(),
        originalname: z.string(),
        encoding: z.string(),
        mimetype: z.enum(mimetype),
        buffer: z.any().optional(),
        path: z.string().optional(),
        size: z.number(),
      })
      .superRefine((args, ctx) => {
        if (!args.path && !args.buffer) {
          ctx.addIssue({
            code: 'custom',
            path: ['buffer'],
            message: 'file must be provided as buffer or path',
          });
        }
      });
  },
};

export const login = z.strictObject({
  email: generalValidationFields.email,
  password: generalValidationFields.password,
});

export const signup = login
  .safeExtend({
    username: generalValidationFields.username,
    confirmPassword: generalValidationFields.confirmPassword,
  })
  .refine(
    (data) => {
      return data.password === data.confirmPassword;
    },
    { error: 'password missmatch with confirm password' },
  );
