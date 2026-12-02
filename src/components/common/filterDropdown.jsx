import Dropdown from "react-bootstrap/Dropdown";

// Books list filter (category, place): "Wszystkie" clears it, picking an item
// filters by its id. `current` is the selected item's name, if any.
const FilterDropdown = ({ id, label, items, onFilter, current }) => (
  <Dropdown>
    <Dropdown.Toggle variant={current ? "success" : "outline-success"} id={id}>
      {current || label}
    </Dropdown.Toggle>

    <Dropdown.Menu>
      <Dropdown.Item onClick={() => onFilter(null)}>Wszystkie</Dropdown.Item>
      {items.map((item) => (
        <Dropdown.Item key={item.id} onClick={() => onFilter(item.id)}>
          {item.name}
        </Dropdown.Item>
      ))}
    </Dropdown.Menu>
  </Dropdown>
);

export default FilterDropdown;
