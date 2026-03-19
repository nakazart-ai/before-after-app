export interface Staff {
  id: string;
  name: string;
  created_at: string;
}

export interface Report {
  id: string;
  site_name: string;
  work_date: string;
  staff_id: string | null;
  staff_name: string;
  before_image_url: string | null;
  after_image_url: string | null;
  before_comment: string | null;
  after_comment: string | null;
  notes: string | null;
  customer_email: string | null;
  public_token: string;
  customer_confirmed: boolean;
  customer_confirmed_at: string | null;
  created_at: string;
}
