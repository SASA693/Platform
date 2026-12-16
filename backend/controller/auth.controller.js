const { sql, getPool, query, handle } = require("../db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = handle(async (req, res) => {
  const { student_name, email, password, grade, phone, parent_phone } = req.body;
  if (!student_name || !email || !password || !grade || !req.file)
    return res.status(400).json("اكمل كل البيانات وارفع الوثيقة (صورة أو PDF)");

  const hashed = bcrypt.hashSync(password, 10);
  const transaction = new sql.Transaction(await getPool());
  await transaction.begin();
  try {
    const result = await query(
      `INSERT INTO students (student_name,email,password,grade,phone,parent_phone)
       OUTPUT INSERTED.student_id
       VALUES (@student_name,@email,@password,@grade,@phone,@parent_phone)`,
      { student_name, email, password: hashed, grade, phone, parent_phone },
      transaction
    );
    await query(
      "INSERT INTO student_documents (student_id,document_type,file_path) VALUES (@id,'national_id',@file)",
      { id: result.recordset[0].student_id, file: req.file.path },
      transaction
    );
    await transaction.commit();
  } catch (err) {
    await transaction.rollback().catch(() => {});
    if (err.number === 2627 || err.number === 2601)
      return res.status(409).json("البريد مسجل قبل كده");
    throw err;
  }
  res.json({ message: "تم التسجيل ⏳ الحساب في انتظار الموافقة" });
});

exports.login = handle(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json("اكتب البريد وكلمة السر");
  const { recordset } = await query("SELECT * FROM students WHERE email=@email", { email });
  if (recordset.length === 0) return res.status(404).json("غير موجود");
  const student = recordset[0];
  if(student.account_status!=="APPROVED")
    return res.status(403).json("الحساب لم يتم تفعيله");
  const valid = bcrypt.compareSync(password, student.password);
  if(!valid) return res.status(401).json("كلمة السر خطأ");
  // create short-lived access token
  const accessToken = jwt.sign({id:student.student_id}, process.env.JWT_SECRET, { expiresIn: '15m' });
  // create refresh token (longer lived)
  const refreshSecret = process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET;
  const refreshToken = jwt.sign({id:student.student_id}, refreshSecret, { expiresIn: '7d' });

  // set HttpOnly cookie for refresh token
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  res.json({ token: accessToken });
});

exports.refreshToken = (req, res) => {
  const token = req.cookies && req.cookies.refreshToken;
  if (!token) return res.status(401).json('محتاج توكن');
  const refreshSecret = process.env.REFRESH_TOKEN_SECRET || process.env.JWT_SECRET;
  try {
    const decoded = jwt.verify(token, refreshSecret);
    const accessToken = jwt.sign({ id: decoded.id }, process.env.JWT_SECRET, { expiresIn: '15m' });
    return res.json({ token: accessToken });
  } catch (err) {
    return res.status(403).json('توكن غير صالح');
  }
};

exports.logout = (req, res) => {
  res.clearCookie('refreshToken');
  res.json({ message: 'تم تسجيل الخروج' });
};
