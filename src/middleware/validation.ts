import { body, ValidationChain } from 'express-validator';

export const validatePhoneNumber: ValidationChain[] = [
  body('phoneNumber')
    .isLength({ min: 10, max: 15 })
    .withMessage('Phone number must be between 10-15 digits')
    .matches(/^\+?[1-9]\d{1,14}$/)
    .withMessage('Please enter a valid phone number')
];

export const validateOTP: ValidationChain[] = [
  body('phoneNumber')
    .isLength({ min: 10, max: 15 })
    .withMessage('Phone number must be between 10-15 digits'),
  body('otp')
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP must be 6 digits')
    .isNumeric()
    .withMessage('OTP must contain only numbers')
];

export const validateUserProfile: ValidationChain[] = [
  body('name')
    .optional()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2-100 characters')
    .trim(),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please enter a valid email')
    .normalizeEmail()
];

export const validateMapPin: ValidationChain[] = [
  body('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('type')
    .isIn(['flat', 'flatmate', 'review', 'sell'])
    .withMessage('Type must be one of: flat, flatmate, review, sell'),
  body('title')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5-200 characters')
    .trim(),
  body('description')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10-1000 characters')
    .trim(),
  body('address')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Address must be less than 500 characters')
    .trim()
];

export const validateChatMessage: ValidationChain[] = [
  body('roomId')
    .isMongoId()
    .withMessage('Invalid room ID'),
  body('content')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Message content must be between 1-2000 characters')
    .trim(),
  body('messageType')
    .optional()
    .isIn(['text', 'image', 'file'])
    .withMessage('Message type must be one of: text, image, file')
];