type Profile = {
  short_nik: string;
  long_nik: string;
  name: string;
  dob: string;
  pob: string;
  email: string;
  photo_path: string;
  organization_unit_code: string;
  organization_unit_name: string;
  grade_code: string;
  grade_name: string;
  job_code: string;
  job_name: string;
  position_code: string;
  position_name: string;
  primary_phone: string;
  branch_code: string;
  branch_name: string;
  office_type_id: string;
  office_type: string;
  leader_code: string;
  leader_name: string;
  status: string;
  join_date: string;
  retirement_date: string;
  gender: string;
  religion: string;
  relation: string;
  address: string;
};

type Couple = {
  name: string;
  birth_place: string;
  birth_date: string;
  relationship: string;
  gender: string;
  tunjangan_status: string;
};

type Children = {
  name: string;
  birth_date: string;
  relationship: string;
  gender: string;
  tunjangan_status: string;
};

type EmployeeIdentity = {
  profile: Profile | null;
  couple?: Couple | null;
  children?: Children[] | null;
};

export { EmployeeIdentity };
