
const Input = ({ label, name, value, onChange, type }) => (
  <div className="form-group">
    <label>{label}</label>
    <input
      className="form-control"
      name={name}
      value={value}
      onChange={onChange}
      type={type}
      noValidate
    />
  </div>
);

export default Input;
