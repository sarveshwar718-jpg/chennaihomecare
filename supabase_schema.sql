-- ==============================================================================
-- CHENNAI HOMES CARE (CHC) - SUPABASE DATABASE SCHEMA & RLS POLICIES
-- Execute this script in the Supabase SQL Editor (https://supabase.com/dashboard)
-- ==============================================================================

-- 1. Create Branches Table
CREATE TABLE IF NOT EXISTS public.branches (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_tamil TEXT NOT NULL,
  phone TEXT NOT NULL,
  phone_display TEXT NOT NULL,
  lat NUMERIC(9, 6),
  lng NUMERIC(9, 6),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Registered Technicians / Workers Table
CREATE TABLE IF NOT EXISTS public.workers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  trade TEXT NOT NULL,
  branch_id TEXT REFERENCES public.branches(id) ON DELETE SET NULL,
  active_jobs_count INT DEFAULT 0,
  rating NUMERIC(3, 2) DEFAULT 4.90,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create Users / Account Table
CREATE TABLE IF NOT EXISTS public.users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  phone TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'worker', 'branch_admin', 'super_admin')),
  branch_id TEXT REFERENCES public.branches(id) ON DELETE SET NULL,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create Service Bookings Table
CREATE TABLE IF NOT EXISTS public.bookings (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  service_name TEXT NOT NULL,
  sub_services TEXT[] DEFAULT '{}',
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  gps_pin TEXT,
  gps_lat NUMERIC(9, 6),
  gps_lng NUMERIC(9, 6),
  date TEXT NOT NULL,
  time_slot TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'enquiry', 'confirmed', 'assigned', 'accepted', 'in_progress', 'completed', 'paid')),
  status_index INT DEFAULT 0,
  branch_id TEXT REFERENCES public.branches(id) ON DELETE SET NULL,
  branch_name TEXT,
  worker_id TEXT REFERENCES public.workers(id) ON DELETE SET NULL,
  worker_name TEXT,
  worker_phone TEXT,
  worker_trade TEXT,
  handled_by TEXT,
  notes TEXT,
  amount TEXT DEFAULT 'Confirmed on Call',
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'disputed')),
  payment_method TEXT CHECK (payment_method IN ('upi', 'cash')),
  paid_at TIMESTAMPTZ,
  before_photo TEXT,
  after_photo TEXT,
  rating INT,
  review TEXT,
  is_split BOOLEAN DEFAULT FALSE,
  split_jobs JSONB DEFAULT '[]'::jsonb,
  firebase_gps_synced BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4B. Create Sub-Services Catalog Table (Managed exclusively by Super Admin)
CREATE TABLE IF NOT EXISTS public.sub_services (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL,
  name TEXT NOT NULL,
  name_ta TEXT NOT NULL,
  description TEXT NOT NULL,
  description_ta TEXT NOT NULL,
  duration_min INT,
  price_from NUMERIC(10, 2),
  image_url TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Create Booking Items Table (One booking has many items; references sub_services)
CREATE TABLE IF NOT EXISTS public.booking_items (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  service_id TEXT NOT NULL,
  sub_service_id TEXT REFERENCES public.sub_services(id) ON DELETE SET NULL,
  service_name TEXT,
  sub_service TEXT,
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity >= 1 AND quantity <= 10),
  note TEXT,
  split_job_id TEXT,
  worker_id TEXT REFERENCES public.workers(id) ON DELETE SET NULL,
  worker_phone TEXT,
  job_status TEXT DEFAULT 'new',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Create Payments Table (Written only by assigned worker, branch admin of that branch, or super admin)
CREATE TABLE IF NOT EXISTS public.payments (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  job_id TEXT,
  branch_id TEXT REFERENCES public.branches(id) ON DELETE SET NULL,
  worker_id TEXT REFERENCES public.workers(id) ON DELETE SET NULL,
  worker_phone TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL CHECK (method IN ('upi', 'cash')),
  status TEXT NOT NULL DEFAULT 'paid' CHECK (status IN ('paid', 'disputed')),
  paid_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  disputed_at TIMESTAMPTZ,
  disputed_by TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Create Private Config / App Settings Table (Stores Fixed Company Payment QR)
CREATE TABLE IF NOT EXISTS public.app_settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_by TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Seed Initial Branches
INSERT INTO public.branches (id, name, name_tamil, phone, phone_display, lat, lng)
VALUES
  ('poonamallee', 'Poonamallee', 'பூந்தமல்லி', '9087007800', '90870 07800', 13.0489, 80.0967),
  ('avadi', 'Avadi', 'ஆவடி', '7448434445', '74484 34445', 13.1147, 80.1018),
  ('thiruvallur', 'Thiruvallur', 'திருவள்ளூர்', '9092262266', '90922 62266', 13.1432, 79.9084),
  ('chennai', 'All over Chennai', 'சென்னை முழுவதும்', '7448434446', '74484 34446', 13.0827, 80.2707)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  name_tamil = EXCLUDED.name_tamil,
  phone = EXCLUDED.phone,
  phone_display = EXCLUDED.phone_display;

-- 9. Seed Admins & Super Admin in public.users for RLS verification
INSERT INTO public.users (phone, name, role, branch_id, active)
VALUES
  ('9087007800', 'Poonamallee Branch Admin', 'branch_admin', 'poonamallee', TRUE),
  ('7448434445', 'Avadi Branch Admin', 'branch_admin', 'avadi', TRUE),
  ('9092262266', 'Thiruvallur Branch Admin', 'branch_admin', 'thiruvallur', TRUE),
  ('7448434446', 'All Chennai Admin', 'branch_admin', 'chennai', TRUE),
  ('9999999999', 'Super Admin (Head Office)', 'super_admin', NULL, TRUE)
ON CONFLICT (phone) DO UPDATE SET
  name = EXCLUDED.name,
  role = EXCLUDED.role,
  branch_id = EXCLUDED.branch_id,
  active = TRUE;

-- 10. Seed Initial Registered Technicians
INSERT INTO public.workers (id, name, phone, trade, branch_id, active_jobs_count, rating, active)
VALUES
  ('W-101', 'Murugan K.', '9876540101', 'Plumber', 'poonamallee', 1, 4.80, TRUE),
  ('W-102', 'Suresh R.', '9876540102', 'Deep Cleaning', 'poonamallee', 1, 4.90, TRUE),
  ('W-103', 'Anbuchelvan M.', '9876540103', 'Painter', 'avadi', 1, 4.70, TRUE),
  ('W-104', 'Venkatesh T.', '9876540104', 'Electrician', 'avadi', 0, 4.90, TRUE),
  ('W-105', 'Pandian S.', '9876540105', 'Carpenter', 'poonamallee', 0, 4.60, TRUE),
  ('W-106', 'Ganesan B.', '9876540106', 'Pest Control', 'thiruvallur', 1, 4.80, TRUE),
  ('W-107', 'Mani P.', '9876540107', 'Renovation & Civil', 'thiruvallur', 0, 4.60, TRUE),
  ('W-108', 'Ramesh V.', '9876540108', 'Cleaning Specialist', 'chennai', 0, 4.70, TRUE),
  ('W-199', 'Deactivated Worker (Test)', '9876540199', 'General Helper', 'poonamallee', 0, 3.20, FALSE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  phone = EXCLUDED.phone,
  trade = EXCLUDED.trade,
  branch_id = EXCLUDED.branch_id,
  active = EXCLUDED.active;

-- 10B. Seed Sub-Services (10 Cleaning, 4 Painting)
INSERT INTO public.sub_services (id, category_id, name, name_ta, description, description_ta, duration_min, price_from, image_url, active, sort_order)
VALUES
  ('bathroom', 'cleaning', 'Bathroom', 'குளியலறை', 'Scrub tiles, taps, glass and fittings to remove hard water stains.', 'டைல்ஸ், குழாய் மற்றும் கண்ணாடியில் உள்ள கறைகளைச் சுத்தம் செய்தல்.', NULL, NULL, '/images/services/bathroom.webp', TRUE, 1),
  ('toilet', 'cleaning', 'Toilet', 'கழிப்பறை', 'Wash and disinfect the bowl, flush tank and surrounding floor.', 'கழிப்பறை கோப்பை, டேங்க் மற்றும் தரையைக் கிருமிநாசினி கொண்டு சுத்தம் செய்தல்.', NULL, NULL, '/images/services/toilet.webp', TRUE, 2),
  ('garden', 'cleaning', 'Garden', 'தோட்டம்', 'Clear dry leaves, sweep pathways and tidy outdoor space.', 'காய்ந்த இலைகளை அகற்றி நடைபாதை மற்றும் தோட்டத்தைச் சுத்தம் செய்தல்.', NULL, NULL, '/images/services/garden.webp', TRUE, 3),
  ('kitchen', 'cleaning', 'Kitchen', 'சமையலறை', 'Clean counter, sink, stove tiles and outer cabinet surfaces.', 'மேடை, சிங்க், அடுப்பு டைல்ஸ் மற்றும் அலமாரி வெளிப்புறத்தைத் துடைத்தல்.', NULL, NULL, '/images/services/kitchen.webp', TRUE, 4),
  ('sofa', 'cleaning', 'Sofa', 'சோபா', 'Vacuum dust and shampoo fabric cushions to lift spots.', 'தூசியை எடுத்து துணி மெத்தை கறைகளை ஷாம்பூ கொண்டு சுத்தம் செய்தல்.', NULL, NULL, '/images/services/sofa.webp', TRUE, 5),
  ('tiles', 'cleaning', 'Tiles', 'டைல்ஸ் தரை', 'Machine scrub floors and clean grout lines across rooms.', 'எந்திரம் மூலம் டைல்ஸ் தரை மற்றும் இணைப்பு இடைவெளிகளைச் சுத்தம் செய்தல்.', NULL, NULL, '/images/services/tiles.webp', TRUE, 6),
  ('terrace', 'cleaning', 'Terrace', 'மாடி', 'Sweep moss, clear drain outlets and wash open terrace floors.', 'பாசி நீக்கி, மழைநீர் வடிகால் துளைகளைத் திறந்து மாடியைக் கழுவுதல்.', NULL, NULL, '/images/services/terrace.webp', TRUE, 7),
  ('room', 'cleaning', 'Room', 'அறை', 'Dust walls, wipe shelves, clean switchboards and mop floors.', 'சுவர் தூசி தட்டி, அலமாரி துடைத்து தரையை மாப் போடுதல்.', NULL, NULL, '/images/services/room.webp', TRUE, 8),
  ('fan_cleaning', 'cleaning', 'Fan cleaning', 'மின்விசிறி சுத்தம்', 'Wipe ceiling and exhaust fan blades and remove built-up dust.', 'சீலிங் மற்றும் எக்ஸாஸ்ட் மின்விசிறி இறக்கைகளில் உள்ள தூசியைச் சுத்தம் செய்தல்.', NULL, NULL, '/images/services/fan-cleaning.webp', TRUE, 9),
  ('window_cleaning', 'cleaning', 'Window cleaning', 'ஜன்னல் சுத்தம்', 'Clean glass panes, sliding tracks, frames and grills.', 'கண்ணாடி, ஸ்லைடிங் டிராக் மற்றும் கம்பிகளைத் துடைத்து சுத்தம் செய்தல்.', NULL, NULL, '/images/services/window-cleaning.webp', TRUE, 10),
  ('wall', 'painting', 'Wall', 'சுவர்', 'Fill small cracks, sand smooth and apply two coats on walls.', 'சிறிய விரிசல்களை அடைத்து, தேய்த்து இரண்டு கோட் பெயிண்ட் அடித்தல்.', NULL, NULL, '/images/services/wall.webp', TRUE, 1),
  ('interior', 'painting', 'Interior', 'உட்புறம்', 'Paint bedroom, hall and ceiling surfaces with low-odor finish.', 'அறைகள், ஹால் மற்றும் கூரைக்கு குறைந்த வாசனையுடன் பெயிண்ட் அடித்தல்.', NULL, NULL, '/images/services/interior.webp', TRUE, 2),
  ('exterior', 'painting', 'Exterior', 'வெளிப்புறம்', 'Apply weather-guard paint on outer compound and balcony walls.', 'வெளிப்புற சுவர் மற்றும் பால்கனிக்கு மழை வெயில் தாங்கும் பெயிண்ட் அடித்தல்.', NULL, NULL, '/images/services/exterior.webp', TRUE, 3),
  ('enamel', 'painting', 'Enamel', 'எனாமல்', 'Coat metal gates, window grills and wooden doors with enamel.', 'இரும்பு கேட், ஜன்னல் கம்பி மற்றும் மர கதவுகளுக்கு எனாமல் பெயிண்ட் பூசுதல்.', NULL, NULL, '/images/services/enamel.webp', TRUE, 4)
ON CONFLICT (id) DO NOTHING;

-- 11. Helper to read normalized 10-digit phone from authenticated JWT claims
CREATE OR REPLACE FUNCTION public.current_user_phone()
RETURNS TEXT
LANGUAGE SQL
STABLE
AS $$
  SELECT RIGHT(REGEXP_REPLACE(COALESCE(auth.jwt()->>'phone', ''), '\D', '', 'g'), 10);
$$;

-- 12. Enable Row Level Security (RLS)
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sub_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;

-- Drop old policies safely if re-running script
DROP POLICY IF EXISTS "Read Branches" ON public.branches;
DROP POLICY IF EXISTS "Read Workers" ON public.workers;
DROP POLICY IF EXISTS "Admin Write Workers" ON public.workers;
DROP POLICY IF EXISTS "Read Users" ON public.users;
DROP POLICY IF EXISTS "Super Admin Write Users" ON public.users;
DROP POLICY IF EXISTS "Bookings Role Read" ON public.bookings;
DROP POLICY IF EXISTS "Bookings Insert Customer or Admin" ON public.bookings;
DROP POLICY IF EXISTS "Bookings Update Assigned Worker or Admin" ON public.bookings;
DROP POLICY IF EXISTS "Booking Items Customer Read" ON public.booking_items;
DROP POLICY IF EXISTS "Booking Items Customer Insert" ON public.booking_items;
DROP POLICY IF EXISTS "Booking Items Worker Read" ON public.booking_items;
DROP POLICY IF EXISTS "Booking Items Branch Admin All" ON public.booking_items;
DROP POLICY IF EXISTS "Booking Items Super Admin All" ON public.booking_items;
DROP POLICY IF EXISTS "Payments Role Read" ON public.payments;
DROP POLICY IF EXISTS "Payments Insert Worker or Admin" ON public.payments;
DROP POLICY IF EXISTS "Payments Update Admin Only" ON public.payments;
DROP POLICY IF EXISTS "App Settings Read All" ON public.app_settings;
DROP POLICY IF EXISTS "App Settings Super Admin Write" ON public.app_settings;

-- Branches: readable by all
CREATE POLICY "Read Branches" ON public.branches FOR SELECT USING (true);

-- Workers: readable for dispatch/lookup; writable only by active branch admin or super admin
CREATE POLICY "Read Workers" ON public.workers FOR SELECT USING (true);
CREATE POLICY "Admin Write Workers" ON public.workers
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.active = TRUE
        AND (
          u.role = 'super_admin'
          OR (u.role = 'branch_admin' AND u.branch_id = workers.branch_id)
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.active = TRUE
        AND (
          u.role = 'super_admin'
          OR (u.role = 'branch_admin' AND u.branch_id = workers.branch_id)
        )
    )
  );

-- Users: users can read own profile; super admin can manage staff
CREATE POLICY "Read Users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Super Admin Write Users" ON public.users
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.role = 'super_admin'
        AND u.active = TRUE
    )
  );

-- Bookings: customers see own bookings; workers see assigned bookings; branch admin sees branch; super admin sees all
CREATE POLICY "Bookings Role Read" ON public.bookings
  FOR SELECT
  USING (
    customer_phone = public.current_user_phone()
    OR worker_phone = public.current_user_phone()
    OR EXISTS (
      SELECT 1 FROM public.booking_items bi
      WHERE bi.booking_id = bookings.id AND bi.worker_phone = public.current_user_phone()
    )
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.active = TRUE
        AND (
          u.role = 'super_admin'
          OR (u.role = 'branch_admin' AND u.branch_id = bookings.branch_id)
        )
    )
  );

CREATE POLICY "Bookings Insert Customer or Admin" ON public.bookings
  FOR INSERT
  WITH CHECK (
    (
      customer_phone = public.current_user_phone()
      AND NOT EXISTS (
        SELECT 1 FROM public.workers w
        WHERE w.phone = public.current_user_phone() AND w.active = TRUE
      )
    )
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.active = TRUE
        AND u.role IN ('branch_admin', 'super_admin')
    )
  );

CREATE POLICY "Bookings Update Assigned Worker or Admin" ON public.bookings
  FOR UPDATE
  USING (
    worker_phone = public.current_user_phone()
    OR customer_phone = public.current_user_phone()
    OR EXISTS (
      SELECT 1 FROM public.booking_items bi
      WHERE bi.booking_id = bookings.id AND bi.worker_phone = public.current_user_phone()
    )
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.active = TRUE
        AND (
          u.role = 'super_admin'
          OR (u.role = 'branch_admin' AND u.branch_id = bookings.branch_id)
        )
    )
  );

-- BOOKING ITEMS RLS:
-- 1) Customers can create and read items ONLY for their own bookings.
CREATE POLICY "Booking Items Customer Read" ON public.booking_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_items.booking_id
        AND b.customer_phone = public.current_user_phone()
    )
  );

CREATE POLICY "Booking Items Customer Insert" ON public.booking_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_items.booking_id
        AND b.customer_phone = public.current_user_phone()
    )
  );

-- 2) Workers can read items ONLY for bookings or split jobs assigned to them.
CREATE POLICY "Booking Items Worker Read" ON public.booking_items
  FOR SELECT
  USING (
    booking_items.worker_phone = public.current_user_phone()
    OR EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.id = booking_items.booking_id
        AND b.worker_phone = public.current_user_phone()
    )
  );

-- 3) Branch Admins can read and change items for their own branch.
CREATE POLICY "Booking Items Branch Admin All" ON public.booking_items
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.users u ON u.phone = public.current_user_phone()
      WHERE b.id = booking_items.booking_id
        AND u.active = TRUE
        AND u.role = 'branch_admin'
        AND u.branch_id = b.branch_id
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.users u ON u.phone = public.current_user_phone()
      WHERE b.id = booking_items.booking_id
        AND u.active = TRUE
        AND u.role = 'branch_admin'
        AND u.branch_id = b.branch_id
    )
  );

-- 4) Super Admin can access all booking items.
CREATE POLICY "Booking Items Super Admin All" ON public.booking_items
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.role = 'super_admin'
        AND u.active = TRUE
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.role = 'super_admin'
        AND u.active = TRUE
    )
  );

-- PAYMENTS RLS:
CREATE POLICY "Payments Role Read" ON public.payments
  FOR SELECT
  USING (
    customer_phone = public.current_user_phone()
    OR worker_phone = public.current_user_phone()
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.active = TRUE
        AND (
          u.role = 'super_admin'
          OR (u.role = 'branch_admin' AND u.branch_id = payments.branch_id)
        )
    )
  );

CREATE POLICY "Payments Insert Worker or Admin" ON public.payments
  FOR INSERT
  WITH CHECK (
    (
      worker_phone = public.current_user_phone()
      AND EXISTS (
        SELECT 1 FROM public.workers w
        WHERE w.phone = public.current_user_phone() AND w.active = TRUE
      )
      AND EXISTS (
        SELECT 1 FROM public.bookings b
        WHERE b.id = payments.booking_id
          AND (
            b.worker_phone = public.current_user_phone()
            OR EXISTS (
              SELECT 1 FROM public.booking_items bi
              WHERE bi.booking_id = b.id AND bi.worker_phone = public.current_user_phone()
            )
          )
      )
    )
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.active = TRUE
        AND (
          u.role = 'super_admin'
          OR (u.role = 'branch_admin' AND u.branch_id = payments.branch_id)
        )
    )
  );

CREATE POLICY "Payments Update Admin Only" ON public.payments
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.active = TRUE
        AND (
          u.role = 'super_admin'
          OR (u.role = 'branch_admin' AND u.branch_id = payments.branch_id)
        )
    )
  );

-- SUB SERVICES RLS:
-- Everyone logged in can read active rows; ONLY Super Admin can write.
DROP POLICY IF EXISTS "Sub Services Logged In Read" ON public.sub_services;
DROP POLICY IF EXISTS "Sub Services Super Admin Write" ON public.sub_services;

CREATE POLICY "Sub Services Logged In Read" ON public.sub_services
  FOR SELECT
  USING (
    (
      active = TRUE
      AND (
        auth.role() = 'authenticated'
        OR public.current_user_phone() <> ''
      )
    )
    OR EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.role = 'super_admin'
        AND u.active = TRUE
    )
  );

CREATE POLICY "Sub Services Super Admin Write" ON public.sub_services
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.role = 'super_admin'
        AND u.active = TRUE
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.role = 'super_admin'
        AND u.active = TRUE
    )
  );

-- APP SETTINGS (Fixed Company Payment QR) RLS:
CREATE POLICY "App Settings Read All" ON public.app_settings
  FOR SELECT
  USING (true);

CREATE POLICY "App Settings Super Admin Write" ON public.app_settings
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.role = 'super_admin'
        AND u.active = TRUE
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.phone = public.current_user_phone()
        AND u.role = 'super_admin'
        AND u.active = TRUE
    )
  );
