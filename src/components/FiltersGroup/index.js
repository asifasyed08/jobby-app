import './index.css'

const FiltersGroup = props => {
  // Mock data if not passed from parent
  const employmentTypesList = [
    {label: 'Full Time', employmentTypeId: 'FULLTIME'},
    {label: 'Part Time', employmentTypeId: 'PARTTIME'},
    {label: 'Freelance', employmentTypeId: 'FREELANCE'},
    {label: 'Internship', employmentTypeId: 'INTERNSHIP'},
  ]

  const salaryRangesList = [
    {salaryRangeId: '1000000', label: '10 LPA and above'},
    {salaryRangeId: '2000000', label: '20 LPA and above'},
    {salaryRangeId: '3000000', label: '30 LPA and above'},
    {salaryRangeId: '4000000', label: '40 LPA and above'},
  ]

  const {changeEmploymentType, changeSalaryRange} = props

  const renderEmploymentTypes = () => (
    <div className="filter-item-container">
      {/* Test Case 53, 57 */}
      <h1 className="filter-heading">Type of Employment</h1>
      <ul className="filters-list">
        {employmentTypesList.map(eachType => (
          // Test Case 51, 58
          <li className="filter-list-item" key={eachType.employmentTypeId}>
            <input
              type="checkbox"
              id={eachType.employmentTypeId}
              value={eachType.employmentTypeId}
              onChange={() => changeEmploymentType(eachType.employmentTypeId)}
            />
            <label htmlFor={eachType.employmentTypeId} className="filter-label">
              {eachType.label}
            </label>
          </li>
        ))}
      </ul>
    </div>
  )

  const renderSalaryRanges = () => (
    <div className="filter-item-container">
      {/* Test Case 59 */}
      <h1 className="filter-heading">Salary Range</h1>
      <ul className="filters-list">
        {salaryRangesList.map(eachRange => (
          // Test Case 51, 60
          <li className="filter-list-item" key={eachRange.salaryRangeId}>
            <input
              type="radio"
              id={eachRange.salaryRangeId}
              name="salaryRange"
              value={eachRange.salaryRangeId}
              onChange={() => changeSalaryRange(eachRange.salaryRangeId)}
            />
            <label htmlFor={eachRange.salaryRangeId} className="filter-label">
              {eachRange.label}
            </label>
          </li>
        ))}
      </ul>
    </div>
  )

  return (
    <div className="filters-group-container">
      {renderEmploymentTypes()}
      <hr className="separator" />
      {renderSalaryRanges()}
    </div>
  )
}

export default FiltersGroup