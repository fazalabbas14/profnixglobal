import { Router } from 'express';
import { z } from 'zod';
import { contactLimiter } from '../middleware/rateLimiter.js';
import { saveConsultation } from '../services/consultationStore.js';

export const contactRouter = Router();

const consultationSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please provide a valid email address.').max(160),
  phone: z.string().trim().max(40).optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  topic: z.enum([
    'General Inquiry',
    'Account Consultation',
    'Global Markets Brokerage',
    'Cryptocurrency & Digital Assets',
    'Private Client & VIP Desk'
  ]),
  preferredTime: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().min(12, 'Please share a brief summary (at least 12 characters).').max(2000),
  consent: z.literal(true, {
    errorMap: () => ({ message: 'Please acknowledge the privacy notice to submit your inquiry.' })
  }),
  // Honeypot anti-spam field — must remain empty
  website: z.string().max(0).optional().default('')
});

contactRouter.post('/', contactLimiter, async (req, res, next) => {
  try {
    // Silent discard if bot fills honeypot
    if (req.body && typeof req.body.website === 'string' && req.body.website.trim() !== '') {
      return res.status(200).json({
        success: true,
        referenceId: 'PFX-RECEIVED',
        message: 'Thank you. Your consultation request has been received.'
      });
    }

    const parsed = consultationSchema.safeParse(req.body);
    if (!parsed.success) {
      const fieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form');
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      return res.status(400).json({
        error: 'Validation Error',
        message: 'Please review the highlighted fields and try again.',
        fieldErrors
      });
    }

    const { website: _ignored, ...cleanData } = parsed.data;
    const result = await saveConsultation(cleanData, {
      userAgent: req.get('user-agent')
    });

    res.status(201).json({
      success: true,
      referenceId: result.referenceId,
      submittedAt: result.submittedAt,
      emailDispatched: result.emailDispatched,
      message: result.emailDispatched
        ? 'Your consultation request has been emailed to our support desk. Our team will respond within one business day.'
        : 'Your consultation request was saved, but an email notification could not be sent. Please contact support@profnixglobal.uk directly.'
    });
  } catch (err) {
    next(err);
  }
});
