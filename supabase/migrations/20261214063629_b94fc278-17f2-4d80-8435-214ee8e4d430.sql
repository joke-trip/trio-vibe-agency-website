ALTER TABLE public.contact_submissions DROP CONSTRAINT contact_submissions_message_check;
ALTER TABLE public.contact_submissions DROP CONSTRAINT contact_submissions_service_needed_check;
CREATE OR REPLACE FUNCTION public.validate_contact_submission_text() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
 IF char_length(NEW.message) > 2000 THEN RAISE EXCEPTION 'Project details exceed 2000 characters' USING ERRCODE = '23514'; END IF;
 IF char_length(NEW.service_needed) < 2 OR char_length(NEW.service_needed) > 400 THEN RAISE EXCEPTION 'Services needed must contain 2 to 400 characters' USING ERRCODE = '23514'; END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER contact_submission_text_validation BEFORE INSERT OR UPDATE ON public.contact_submissions FOR EACH ROW EXECUTE FUNCTION public.validate_contact_submission_text();